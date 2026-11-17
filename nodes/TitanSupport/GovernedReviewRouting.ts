export type GovernedReviewRoute = 'eligible' | 'review' | 'hold';

export interface GovernedRoutingInput {
    intelligence: {
        determination: 'classified' | 'partially_classified' | 'unclassified';
        evidence: {
            sufficiency: 'sufficient' | 'partially_sufficient' | 'insufficient';
        };
    };
    telemetry: {
        execution: {
            status: 'completed' | 'completed_with_degradation' | 'failed_safe';
        };
    };
    governance: {
        disposition:
            | 'approved'
            | 'approved_with_constraints'
            | 'manual_review_required'
            | 'blocked'
            | 'indeterminate';
        constraints: string[];
        policy: {
            intervention: string;
        };
    };
}

/**
 * Routes an already schema-validated Titan Canonical response.
 *
 * This function does not classify evidence, alter confidence,
 * grant transaction authority or manufacture a governance decision.
 *
 * The caller must validate the complete Canonical response first.
 */
export function routeGovernedResponse(
    canonical: GovernedRoutingInput,
): GovernedReviewRoute {
    if (canonical.telemetry.execution.status !== 'completed') {
        return 'hold';
    }

    const { determination, evidence } = canonical.intelligence;
    const { disposition, constraints, policy } = canonical.governance;

    if (disposition === 'blocked' || disposition === 'indeterminate') {
        return 'hold';
    }

    if (determination === 'unclassified' ||
        evidence.sufficiency === 'insufficient') {
        return 'hold';
    }

    if (disposition === 'manual_review_required') {
        return 'review';
    }

    if (disposition === 'approved_with_constraints' ||
        constraints.length > 0 ||
        policy.intervention !== 'none') {
        return 'hold';
    }

    if (determination === 'partially_classified' ||
        evidence.sufficiency === 'partially_sufficient') {
        return 'review';
    }

    if (disposition === 'approved' &&
        determination === 'classified' &&
        evidence.sufficiency === 'sufficient') {
        return 'eligible';
    }

    return 'hold';
}
