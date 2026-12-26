import { schema } from "@/shared/lib/routes.js";

const const__N = ['correctness', 'security', 'maintainability'];

const const_wN = ['pending_confirmation', 'cancelled', 'running', 'completed', 'incomplete', 'no_changes', 'stopped', 'failed'];

const const_kN = ['pending', 'running', 'completed', 'failed', 'stopped'];

const deep_reviewPrepare = schema.object({
  sessionId: schema.uuid(),
  args: schema.optional(schema.string({
    max: 2000
  }))
});

const deep_reviewStart = schema.object({
  sessionId: schema.uuid(),
  deepReviewId: schema.optional(schema.uuid()),
  args: schema.optional(schema.string({
    max: 2000
  })),
  confirmed: schema.boolean()
});

const deep_reviewStop = schema.object({
  sessionId: schema.uuid(),
  deepReviewId: schema.uuid()
});

const deep_reviewFindingDismiss = schema.object({
  sessionId: schema.uuid(),
  deepReviewId: schema.uuid(),
  findingId: schema.uuid()
});

const deep_reviewFindingFix = schema.object({
  sessionId: schema.uuid(),
  deepReviewId: schema.uuid(),
  findingId: schema.uuid()
});

const deep_reviewApply_fixes = schema.object({
  sessionId: schema.uuid(),
  deepReviewId: schema.uuid()
});

const deep_reviewUpdated = schema.object({
  deepReviewId: schema.uuid(),
  linkedReviewId: schema.nullable(schema.uuid()),
  reviewScope: schema.literal('local_deep'),
  isCloudService: schema.literal(false),
  isUltrareview: schema.literal(false),
  status: schema.oneOf(const_wN),
  usageConfirmed: schema.boolean(),
  plannedSubagentCount: schema.number({
    int: true,
    min: 1,
    max: 10
  }),
  startedSubagentCount: schema.number({
    int: true,
    min: 0,
    max: 10
  }),
  isIncomplete: schema.boolean(),
  isEmptyDiff: schema.boolean(),
  autoAppliedFixes: schema.literal(false),
  summary: schema.string({
    max: 20000
  }),
  originDiffVersion: schema.string({
    min: 1,
    max: 128
  }),
  latestDiffVersion: schema.string({
    min: 1,
    max: 128
  }),
  counts: schema.object({
    totalCount: schema.number({
      int: true,
      min: 0
    }),
    openCount: schema.number({
      int: true,
      min: 0
    }),
    fixedCount: schema.number({
      int: true,
      min: 0
    }),
    dismissedCount: schema.number({
      int: true,
      min: 0
    }),
    locatableCount: schema.number({
      int: true,
      min: 0
    }),
    unlocatableCount: schema.number({
      int: true,
      min: 0
    }),
    fileCount: schema.number({
      int: true,
      min: 0
    }),
    rawTotalCount: schema.number({
      int: true,
      min: 0
    }),
    dedupedCount: schema.number({
      int: true,
      min: 0
    })
  }),
  concurrency: schema.object({
    plannedSubagentCount: schema.number({
      int: true,
      min: 0
    }),
    startedSubagentCount: schema.number({
      int: true,
      min: 0
    }),
    completedSubagentCount: schema.number({
      int: true,
      min: 0
    }),
    failedSubagentCount: schema.number({
      int: true,
      min: 0
    }),
    stoppedSubagentCount: schema.number({
      int: true,
      min: 0
    }),
    overlappingPairCount: schema.number({
      int: true,
      min: 0
    }),
    maxConcurrentSubagents: schema.number({
      int: true,
      min: 0
    }),
    hasParallelOverlap: schema.boolean()
  }),
  subagents: schema.array(schema.object({
    id: schema.uuid(),
    direction: schema.oneOf(const__N),
    status: schema.oneOf(const_kN),
    rawFindingCount: schema.number({
      int: true,
      min: 0
    }),
    errorMessage: schema.nullable(schema.string({
      max: 2000
    }))
  }), {
    max: 10
  })
});

export const const_deepReviewPrepare = {
  'deep_review.prepare': deep_reviewPrepare,
  'deep_review.start': deep_reviewStart,
  'deep_review.stop': deep_reviewStop,
  'deep_review.finding.dismiss': deep_reviewFindingDismiss,
  'deep_review.finding.fix': deep_reviewFindingFix,
  'deep_review.apply_fixes': deep_reviewApply_fixes,
  'chrome.pairing.create': schema.object({}),
  'chrome.pairing.cancel': schema.object({
    offerId: schema.string({
      min: 1,
      max: 64
    })
  }),
  'chrome.client.remove': schema.object({
    clientIdToRemove: schema.string({
      min: 1,
      max: 64
    })
  }),
  'chrome.tab.revoke': schema.object({
    tab: schema.string({
      min: 1,
      max: 40
    })
  }),
  'message.retry_held': schema.object({
    sessionId: schema.uuid(),
    messageId: schema.optional(schema.uuid())
  })
};

export const const_Lk = Object.keys(const_deepReviewPrepare);

const const_PN = ['closed', 'archived', 'engine_exited', 'auth_expired', 'remote_restarted', 'helper_stopped', 'helper_replaced', 'long_absence', 'helper_shutdown', 'unknown'];

const const_SN = ['prompt', 'host_key', 'cannot_reconnect'];

const droppedEvents = schema.number({
  int: true,
  min: 0
});

const messageReleased = schema.object({
  messageId: schema.uuid(),
  reason: schema.literal('policy_not_loaded')
});

export const const_deepReviewUpdated = {
  'deep_review.updated': deep_reviewUpdated,
  'remote.connection': schema.object({
    phase: schema.literal('connected', 'waiting', 'connecting', 'manual'),
    attempts: droppedEvents,
    nextAttemptAt: schema.nullable(droppedEvents)
  }),
  'remote.output_gap': schema.object({
    droppedEvents
  }),
  'remote.process': schema.object({
    action: schema.literal('rejoined', 'restarting', 'stopped'),
    reason: schema.nullable(schema.oneOf(const_PN))
  }),
  'message.held': messageReleased,
  'message.released': messageReleased,
  'environment.preparing': schema.object({
    stage: schema.string({
      min: 1,
      max: 128
    })
  }),
  'remote.attention': schema.object({
    reason: schema.oneOf(const_SN),
    attentionId: schema.uuid()
  })
};

export const const_deepReviewUpdated2 = {
  'deep_review.updated': {
    durable: true,
    fromRunner: false
  },
  'remote.connection': {
    durable: false,
    fromRunner: false
  },
  'remote.process': {
    durable: true,
    fromRunner: false
  },
  'remote.output_gap': {
    durable: true,
    fromRunner: false
  },
  'message.held': {
    durable: true,
    fromRunner: false
  },
  'message.released': {
    durable: true,
    fromRunner: false
  },
  'environment.preparing': {
    durable: false,
    fromRunner: false
  },
  'remote.attention': {
    durable: false,
    fromRunner: false
  }
};

export const PERMISSION_MODES = ['default', 'acceptEdits', 'plan', 'bypassPermissions', 'auto', 'dontAsk'];

export const const_Mk = ['default', 'acceptEdits', 'plan', 'bypassPermissions'];

export const EFFORT_LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'];

export const const_Nk = ['next', 'now'];

export const const_DN2 = ['tool', 'question', 'plan', 'elicitation'];

export const const_LN = ['normal', 'dangerous', 'outside_workspace'];

export const const_MN = ['allow', 'deny'];

export const const_NN = ['once', 'session', 'always'];

export const const_Fk = ['once', 'hourly', 'daily', 'weekly', 'cron', 'manual'];

export const const_FN = ['pending', 'running', 'completed', 'failed', 'skipped', 'missed', 'approval_pending'];
