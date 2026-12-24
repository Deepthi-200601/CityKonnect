var CKInterventionIntelligence = Class.create();

CKInterventionIntelligence.prototype = {

    initialize: function() {

        this.ASSET = 'x_snc_citykonnect_civic_asset';
        this.CASE = 'x_snc_citykonnect_civic_case';
        this.RELATED = 'x_snc_citykonnect_related_asset';

        this.THRESHOLD = 3;
        this.WINDOW_DAYS = 30;

        this.VALID_STATES = '-1,2,-5,-2,-3,3';

        this.VALID_SOURCES =
            'citizen_report,scheduled_inspection';

        this.VALID_RELATIONSHIPS =
            'depends_on,affects,connected_to';

        this.VALID_CATEGORIES =
            'road_damage,drainage_issue,streetlight_issue,' +
            'garbage_sanitation,water_supply_issue';
    },


    // Evaluate qualifying complaints without creating records.
    preview: function(assetId) {

        // Restrict this initial diagnostic method to administrators.
        if (!gs.hasRole('admin')) {
            return {
                success: false,
                error: 'Unauthorized diagnostic execution'
            };
        }

        assetId = String(assetId || '');

        if (!/^[0-9a-f]{32}$/i.test(assetId)) {
            return {
                success: false,
                error: 'Invalid Civic Asset sys_id'
            };
        }

        var asset = new GlideRecord(this.ASSET);

        if (!asset.get(assetId) ||
            asset.getValue('active') !== '1') {

            return {
                success: false,
                error: 'Civic Asset is missing or inactive'
            };
        }

        // Calculate the rolling 30-day window.
        var end = new GlideDateTime();

        var start = new GlideDateTime(end.getValue());

        start.addDaysUTC(-this.WINDOW_DAYS);

        // Identify the primary and directly linked assets.
        var assetIds = this._getEligibleAssets(assetId);

        // Retrieve qualifying complaints.
        var evidence = this._getQualifyingComplaints(
            assetId,
            assetIds,
            start.getValue(),
            end.getValue()
        );

        var count = evidence.length;

        return {
            success: true,

            primary_asset: assetId,

            asset_name:
                asset.getValue('asset_name'),

            asset_type:
                asset.getValue('asset_type'),

            responsible_department:
                asset.getValue('department'),

            department_name:
                asset.getDisplayValue('department'),

            follow_up_category:
                this._getCategoryForAsset(
                    asset.getValue('asset_type')
                ),

            window_start: start.getValue(),
            window_end: end.getValue(),

            eligible_assets: assetIds,

            qualifying_count: count,
            threshold: this.THRESHOLD,

            threshold_reached:
                count >= this.THRESHOLD,

            evidence: evidence
        };
    },


    // Find active, directly linked Civic Assets.
    _getEligibleAssets: function(primaryId) {

        var ids = [primaryId];

        var related = new GlideRecord(this.RELATED);

        related.addQuery('active', true);

        related.addQuery(
            'relationship_type',
            'IN',
            this.VALID_RELATIONSHIPS
        );

        var condition = related.addQuery(
            'source_asset', primaryId
        );

        condition.addOrCondition(
            'related_asset', primaryId
        );

        related.query();

        while (related.next()) {

            var source =
                related.getValue('source_asset');

            var target =
                related.getValue('related_asset');

            var linkedId =
                source === primaryId ? target : source;

            if (!linkedId ||
                ids.indexOf(linkedId) !== -1) {
                continue;
            }

            var linked = new GlideRecord(this.ASSET);

            if (linked.get(linkedId) &&
                linked.getValue('active') === '1') {

                ids.push(linkedId);
            }
        }

        ids.sort();

        return ids;
    },


    // Retrieve unique qualifying Civic Cases.
    _getQualifyingComplaints: function(
        primaryId, assetIds, start, end
    ) {

        var evidence = [];

        var civicCase = new GlideRecord(this.CASE);

        civicCase.addQuery(
            'civic_asset', 'IN', assetIds.join(',')
        );

        civicCase.addQuery(
            'opened_at', '>=', start
        );

        civicCase.addQuery(
            'opened_at', '<=', end
        );

        civicCase.addQuery(
            'state', 'IN', this.VALID_STATES
        );

        civicCase.addQuery(
            'complaint_source',
            'IN',
            this.VALID_SOURCES
        );

        civicCase.addQuery(
            'category',
            'IN',
            this.VALID_CATEGORIES
        );

        civicCase.addNullQuery('duplicate_of');

        civicCase.orderBy('opened_at');
        civicCase.orderBy('sys_id');

        civicCase.query();

        while (civicCase.next()) {

            var caseAsset =
                civicCase.getValue('civic_asset');

            var reason;

            if (caseAsset === primaryId) {

                reason =
                    'Qualifying complaint on the primary asset';

            } else {

                reason =
                    'Qualifying complaint on a directly linked asset';
            }

            evidence.push({

                civic_case:
                    civicCase.getUniqueValue(),

                case_number:
                    civicCase.getValue('number'),

                civic_asset:
                    caseAsset,

                asset_name:
                    civicCase.getDisplayValue('civic_asset'),

                complaint_category:
                    civicCase.getValue('category'),

                complaint_opened_at:
                    civicCase.getValue('opened_at'),

                evidence_reason:
                    reason
            });
        }

        return evidence;
    },


    // Map asset types to approved Civic Case categories.
    _getCategoryForAsset: function(assetType) {

        var mapping = {

            road: 'road_damage',

            drain: 'drainage_issue',

            streetlight: 'streetlight_issue',

            waste_bin: 'garbage_sanitation',

            water_pipeline: 'water_supply_issue'
        };

        return mapping[assetType] || '';
    },


    type: 'CKInterventionIntelligence'
};
