var CKComplaintSimilarity = Class.create();

CKComplaintSimilarity.prototype = {

    initialize: function () {

        this.TABLE =
            'x_snc_citykonnect_civic_case';

        this.SOLUTION =
            'ml_x_snc_x_snc_citykonnect_global_citykonnect_complaint_similarity';

        this.MIN_SCORE = 80;

        this.STATES = [
            '1', '-1', '2', '-5', '-3'
        ];

        this.SOURCES = [
            'citizen_report',
            'scheduled_inspection'
        ];

        this.CATEGORIES = [
            'road_damage',
            'drainage_issue',
            'streetlight_issue',
            'garbage_sanitation',
            'water_supply_issue'
        ];
    },

    preview: function (input) {

        if (!gs.hasRole('admin') &&
            !gs.hasRole('x_snc_citykonnect.admin')) {

            return this._result(
                false, 'Unauthorized execution'
            );
        }

        input = input || {};

        var assetId = String(
            input.civic_asset || ''
        ).trim();

        var category = String(
            input.category || ''
        ).trim();

        var priority = String(
            input.priority || ''
        );

        var source = String(
            input.complaint_source || ''
        );

        var title = String(
            input.short_description || ''
        ).trim();

        var description = String(
            input.description || ''
        ).trim();

        var caseId = String(
            input.case_id || ''
        );

        // Validate incoming complaint eligibility.

        if (this.SOURCES.indexOf(source) === -1) {

            return this._result(
                true, 'Ineligible complaint source'
            );
        }

        if (['3', '4'].indexOf(priority) === -1) {

            return this._result(
                true, 'Protected priority'
            );
        }

        if (!/^[a-f0-9]{32}$/i.test(assetId)) {

            return this._result(
                true, 'Valid asset required'
            );
        }

        if (this.CATEGORIES.indexOf(category) === -1) {

            return this._result(
                true, 'Confirmed category required'
            );
        }

        if (!title || !description) {

            return this._result(
                true, 'Insufficient complaint text'
            );
        }

        try {

            var asset = new GlideRecordSecure(
                'x_snc_citykonnect_civic_asset'
            );

            if (!asset.get(assetId) ||
                asset.getValue('active') !== '1') {

                return this._result(
                    true, 'Asset unavailable or inactive'
                );
            }

            var solution =
                sn_ml.SimilaritySolutionStore.get(
                    this.SOLUTION
                );

            var version =
                solution.getActiveVersion();

            var raw = version.predict(
                [{
                    short_description: title,
                    description: description
                }],
                {
                    top_n: 10,
                    apply_threshold: true
                }
            );

            var predictions =
                JSON.parse(String(raw));

            var result = this._result(
                true, 'No eligible semantic match'
            );

            var best = null;

            for (var key in predictions) {

                if (!predictions.hasOwnProperty(key)) {
                    continue;
                }

                var matches = predictions[key];

                if (!Array.isArray(matches)) {
                    continue;
                }

                for (var i = 0; i < matches.length; i++) {

                    var prediction = matches[i];

                    var candidateId = String(
                        prediction.predictedSysId || ''
                    );

                    var score = Number(
                        prediction.confidence
                    );

                    result.predictions_examined++;

                    if (!/^[a-f0-9]{32}$/i.test(
                        candidateId
                    ) ||
                        !isFinite(score) ||
                        score < this.MIN_SCORE ||
                        score > 100 ||
                        candidateId === caseId) {

                        continue;
                    }

                    var civic = new GlideRecordSecure(
                        this.TABLE
                    );

                    if (!civic.get(candidateId)) {
                        continue;
                    }

                    var reasons = [];

                    if (civic.getValue('active') !== '1') {

                        reasons.push('Inactive case');
                    }

                    if (this.STATES.indexOf(
                        civic.getValue('state')
                    ) === -1) {

                        reasons.push(
                            'Ineligible lifecycle state'
                        );
                    }

                    if (civic.getValue('civic_asset') !==
                        assetId) {

                        reasons.push('Different asset');
                    }

                    if (civic.getValue('category') !==
                        category) {

                        reasons.push('Different category');
                    }

                    if (civic.getValue('priority') !==
                        priority) {

                        reasons.push('Different priority');
                    }

                    if (civic.getValue('duplicate_of')) {

                        reasons.push('Already a duplicate');
                    }

                    if (this.SOURCES.indexOf(
                        civic.getValue('complaint_source')
                    ) === -1) {

                        reasons.push(
                            'Ineligible complaint source'
                        );
                    }

                    if (reasons.length > 0) {

                        result.rejected_candidates.push({
                            case_number:
                                civic.getValue('number'),
                            confidence: score,
                            reasons: reasons
                        });

                        continue;
                    }

                    var candidate = {
                        case_id: candidateId,
                        case_number:
                            civic.getValue('number'),
                        confidence: score,
                        created_on:
                            civic.getValue('sys_created_on')
                    };

                    // Highest confidence first.
                    // Oldest case breaks an equal-score tie.

                    if (!best ||
                        candidate.confidence >
                            best.confidence ||
                        (
                            candidate.confidence ===
                                best.confidence &&
                            (
                                candidate.created_on <
                                    best.created_on ||
                                (
                                    candidate.created_on ===
                                        best.created_on &&
                                    candidate.case_id <
                                        best.case_id
                                )
                            )
                        )) {

                        best = candidate;
                    }
                }
            }

            if (best) {

                result.candidate_found = true;
                result.candidate = best;

                result.reason =
                    'Potential duplicate requires review';
            }

            return result;

        } catch (ex) {

            return this._result(
                false,
                'Similarity unavailable: ' +
                (ex.message || String(ex))
            );
        }
    },

    _result: function (success, reason) {

        return {
            success: success,
            candidate_found: false,
            candidate: null,
            predictions_examined: 0,
            rejected_candidates: [],
            automatic_duplicate: false,
            reason: reason
        };
    },

    type: 'CKComplaintSimilarity'
};
