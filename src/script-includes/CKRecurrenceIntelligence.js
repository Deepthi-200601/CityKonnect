var CKRecurrenceIntelligence = Class.create();

CKRecurrenceIntelligence.prototype = {

    initialize: function () {
        this.CASE_TABLE =
            'x_snc_citykonnect_civic_case';

        this.EVENT_TABLE =
            'x_snc_citykonnect_recurrence_event';

        this.WINDOW_DAYS = 30;
    },

    previewNewComplaint: function (caseId) {

        if (!gs.hasRole('admin') &&
            !gs.hasRole('x_snc_citykonnect.admin')) {
            return this._reject('Unauthorized request');
        }

        caseId = String(caseId || '').trim();

        if (!/^[a-f0-9]{32}$/i.test(caseId)) {
            return this._reject('Invalid case ID');
        }

        var current = new GlideRecordSecure(
            this.CASE_TABLE
        );

        if (!current.get(caseId)) {
            return this._reject('Civic Case not found');
        }

        var source = current.getValue(
            'complaint_source'
        );

        if (source !== 'citizen_report' &&
            source !== 'scheduled_inspection') {

            return this._reject(
                'Ineligible complaint source'
            );
        }

        var state = current.getValue('state');

        if (state === '7' ||
            state === '4' ||
            !current.duplicate_of.nil()) {

            return this._reject(
                'Duplicate or cancelled complaint'
            );
        }

        var assetId = current.getValue(
            'civic_asset'
        );

        var category = current.getValue(
            'category'
        );

        var categories = [
            'road_damage',
            'drainage_issue',
            'streetlight_issue',
            'garbage_sanitation',
            'water_supply_issue'
        ];

        if (!assetId ||
            categories.indexOf(category) === -1) {

            return this._reject(
                'Missing asset or eligible category'
            );
        }

        var asset = new GlideRecordSecure(
            'x_snc_citykonnect_civic_asset'
        );

        if (!asset.get(assetId) ||
            asset.getValue('active') !== '1') {

            return this._reject(
                'Asset unavailable or inactive'
            );
        }

        var openedAt = current.getValue('opened_at');

        if (!openedAt) {
            return this._reject(
                'Complaint timestamp unavailable'
            );
        }

        var eventTime = new GlideDateTime(openedAt);

        if (eventTime.compareTo(
            new GlideDateTime()) > 0) {

            return this._reject(
                'Future complaint timestamp'
            );
        }

        var windowStart = new GlideDateTime(
            eventTime.getValue()
        );

        windowStart.addDaysUTC(-this.WINDOW_DAYS);

        var previous = new GlideRecordSecure(
            this.CASE_TABLE
        );

        previous.addQuery('civic_asset', assetId);
        previous.addQuery('category', category);
        previous.addQuery('sys_id', '!=', caseId);

        previous.addQuery(
            'complaint_source',
            'IN',
            'citizen_report,scheduled_inspection'
        );

        previous.addQuery('state', 'NOT IN', '7,4');
        previous.addNullQuery('duplicate_of');

        previous.addQuery(
            'resolved_date',
            '>=',
            windowStart.getValue()
        );

        previous.addQuery(
            'resolved_date',
            '<',
            eventTime.getValue()
        );

        previous.addQuery(
            'opened_at',
            '<',
            eventTime.getValue()
        );

        previous.orderByDesc('resolved_date');
        previous.orderBy('sys_id');

        previous.setLimit(1);
        previous.query();

        if (!previous.next()) {

            return this._reject(
                'No qualifying previous repair within monitoring window'
            );
        }

        var previousId = previous.getUniqueValue();

        var repairTime = previous.getValue(
            'resolved_date'
        );

        // One recurrence per distinct repair cycle.

        var eventKey =
            previousId + '|' + repairTime;

        var existing = new GlideRecordSecure(
            this.EVENT_TABLE
        );

        if (existing.get('event_key', eventKey)) {

            return {
                eligible: false,
                already_recorded: true,
                reason: 'Repair cycle already has a recurrence',
                recurrence_number: parseInt(
                    existing.getValue(
                        'recurrence_number'
                    ), 10
                )
            };
        }

        var previousState = previous.getValue(
            'state'
        );

        if (previousState !== '-2' &&
            previousState !== '3') {

            return this._reject(
                'Previous repair is no longer in a resolved or closed state'
            );
        }

        // Retrieve earlier recurrence history
        // associated with the previous repair case.

        var rootCase = previousId;
        var priorCount = 0;

        var history = new GlideRecordSecure(
            this.EVENT_TABLE
        );

        history.addQuery(
            'trigger_case',
            previousId
        );

        history.addQuery(
            'event_date',
            '<=',
            repairTime
        );

        history.orderByDesc('recurrence_number');
        history.orderByDesc('event_date');
        history.setLimit(1);
        history.query();

        if (history.next()) {

            rootCase = history.getValue(
                'root_case'
            );

            priorCount = parseInt(
                history.getValue(
                    'recurrence_number'
                ), 10
            );

            if (!rootCase ||
                isNaN(priorCount) ||
                priorCount < 1) {

                return this._reject(
                    'Invalid recurrence history'
                );
            }

        } else {

            var storedCount = parseInt(
                previous.getValue(
                    'recurrence_count'
                ) || '0', 10
            );

            if (storedCount > 0 ||
                !previous.recurrence_of.nil()) {

                return this._reject(
                    'Recurrence history requires reconciliation'
                );
            }
        }

        var nextCount = priorCount + 1;

        return {
            eligible: true,
            event_key: eventKey,
            event_type: 'new_complaint',

            root_case: rootCase,

            previous_case: previousId,

            previous_case_number:
                previous.getValue('number'),

            trigger_case: caseId,

            trigger_case_number:
                current.getValue('number'),

            civic_asset: assetId,

            asset_name:
                asset.getValue('asset_name'),

            category: category,

            previous_resolution: repairTime,

            event_date: eventTime.getValue(),

            recurrence_number: nextCount,

            assessment_required: nextCount >= 2,

            monitoring_window_days:
                this.WINDOW_DAYS
        };
    },

    _reject: function (reason) {
        return {
            eligible: false,
            reason: reason
        };
    },

    type: 'CKRecurrenceIntelligence'
};
