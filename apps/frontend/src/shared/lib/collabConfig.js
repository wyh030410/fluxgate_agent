import { schema } from "@/shared/lib/routes.js";
import { fn_Gc } from "@/shared/lib/router.js";
import { PERMISSION_MODES } from "@/shared/lib/deepReviewContracts.js";
import { const_Za, const_rl } from "@/shared/lib/engineContracts.js";
import { const_Nn2, const_Xd, const_i6 } from "@/shared/lib/modelRuntime.js";
import { call, channelName, config, config2, const_S62, const_v6, const_y6, costUsd, defaults2, reason, sessionId } from "@/shared/lib/collabCalls.js";

const const_N62 = schema.object({
  id: schema.string({
    min: 1,
    max: 100
  }),
  topic: schema.string({
    min: 1,
    max: 2000
  }),
  leaderView: schema.string({
    max: 10000
  }),
  collaboratorView: schema.string({
    max: 10000
  }),
  conclusion: schema.string({
    max: 10000
  }),
  reason: schema.string({
    max: 10000
  }),
  status: schema.oneOf(const_v6),
  optionALabel: schema.optional(channelName),
  optionBLabel: schema.optional(channelName),
  userChoice: schema.optional(schema.nullable(schema.object({
    choice: schema.literal('A', 'B', 'custom'),
    customText: channelName,
    decidedAt: schema.iso(),
    messageId: schema.nullable(sessionId)
  })))
});

const report = schema.object({
  id: sessionId,
  accountId: schema.account(),
  sessionId,
  turnId: schema.nullable(sessionId),
  toolUseId: channelName,
  title: channelName,
  consultIds: schema.array(sessionId),
  status: schema.oneOf(const_y6),
  items: schema.array(const_N62, {
    max: 100
  }),
  markdown: reason,
  createdAt: schema.iso(),
  updatedAt: schema.iso()
});

const grant = schema.object({
  id: sessionId,
  accountId: schema.account(),
  sessionId,
  turnId: schema.nullable(sessionId),
  toolUseId: channelName,
  memberId: schema.string({
    min: 1,
    max: 100
  }),
  memberRole: schema.oneOf(const_Xd),
  memberModel: schema.string({
    min: 1,
    max: 200
  }),
  memberName: channelName,
  fromPermission: schema.oneOf(const_Nn2),
  toPermission: schema.oneOf(const_Nn2),
  reason,
  requestedBy: schema.literal('user', 'leader'),
  autoApproved: schema.boolean(),
  status: schema.oneOf(const_S62),
  approvalRequestId: schema.nullable(sessionId),
  createdAt: schema.iso(),
  resolvedAt: schema.nullable(schema.iso()),
  revokedAt: schema.nullable(schema.iso())
});

const const_B62 = schema.object({
  role: schema.oneOf(const_i6),
  memberId: schema.string({
    min: 1,
    max: 100
  }),
  memberName: channelName,
  model: channelName,
  modelLabel: channelName,
  provider: schema.oneOf(const_Za),
  channelId: channelName,
  channelName,
  callCount: schema.number({
    int: true,
    min: 0
  }),
  inputTokens: schema.number({
    min: 0
  }),
  outputTokens: schema.number({
    min: 0
  }),
  cacheReadTokens: schema.number({
    min: 0
  }),
  cacheWriteTokens: schema.number({
    min: 0
  }),
  totalTokens: schema.number({
    min: 0
  }),
  costUsd,
  durationMs: schema.number({
    min: 0
  })
});

const usage = schema.object({
  sessionId,
  byRole: schema.array(const_B62),
  totals: schema.object({
    inputTokens: schema.number({
      min: 0
    }),
    outputTokens: schema.number({
      min: 0
    }),
    cacheReadTokens: schema.number({
      min: 0
    }),
    cacheWriteTokens: schema.number({
      min: 0
    }),
    totalTokens: schema.number({
      min: 0
    }),
    costUsd
  }),
  updatedAt: schema.iso()
});

export const const_setCollabConfig = {
  'session.set_collab_config': schema.object({
    sessionId,
    config,
    updateDefaults: schema.optional(schema.boolean())
  }),
  'collab.defaults.set': schema.object({
    defaults: defaults2
  }),
  'collab.defaults.reset': schema.object({}),
  'collab.recommendation.respond': schema.object({
    targetSessionId: schema.optional(sessionId),
    modelId: schema.string({
      min: 1,
      max: 200
    }),
    action: schema.literal('apply', 'dismiss')
  }),
  'collab.permission.respond': schema.object({
    sessionId,
    grantId: sessionId,
    decision: schema.literal('allow', 'deny')
  }),
  'collab.permission.revoke': schema.object({
    sessionId,
    grantId: sessionId
  }),
  'collab.decision.choose': schema.object({
    sessionId,
    reportId: sessionId,
    itemId: schema.string({
      min: 1,
      max: 100
    }),
    choice: schema.literal('A', 'B', 'custom'),
    customText: schema.optional(schema.string({
      max: 5000
    }))
  }),
  'collab.call.retry': schema.object({
    sessionId,
    callId: sessionId
  }),
  'collab.call.cancel': schema.object({
    sessionId,
    callId: sessionId
  }),
  'collab.call.confirm': schema.object({
    sessionId,
    callId: sessionId,
    decision: schema.literal('allow', 'deny')
  }),
  'collab.review.decide': schema.object({
    sessionId,
    callId: sessionId,
    decision: schema.literal('accept_anyway', 'continue_fix', 'stop')
  })
};

export const const_Gk = Object.keys(const_setCollabConfig);

export const const_collabConfigUpdated = {
  'collab.config.updated': schema.object({
    config: config2
  }),
  'collab.call.updated': schema.object({
    call
  }),
  'collab.decisions.updated': schema.object({
    report
  }),
  'collab.permission.updated': schema.object({
    grant
  }),
  'collab.usage.updated': schema.object({
    usage
  })
};

export const const_collabConfigUpdated2 = {
  'collab.config.updated': {
    durable: true,
    fromRunner: false
  },
  'collab.call.updated': {
    durable: true,
    fromRunner: false
  },
  'collab.decisions.updated': {
    durable: true,
    fromRunner: false
  },
  'collab.permission.updated': {
    durable: true,
    fromRunner: false
  },
  'collab.usage.updated': {
    durable: true,
    fromRunner: false
  }
};

export const fluxgate = 'https://fluxgate.tech';

export const const_Yh = `${fluxgate}/purchase`;

export const const_W62 = `${fluxgate}/subscriptions`;

export const const_S2e = `${fluxgate}/home`;

export const const_Xh = ['fluxgate', 'official', 'anthropic_key'];

export const apiV1WorkbenchAttachmentsPath = '/api/v1/workbench/attachments';

export const const_Xb = {
  file: 'file',
  sessionId: 'sessionId'
};

export const max2 = 20 * 1024 * 1024;

export const max3 = 10;

const max4 = 255;

const const_Qk = ['image', 'pdf', 'document', 'text', 'other'];

const const_X62 = {
  attachmentId: schema.uuid(),
  name: schema.string({
    min: 1,
    max: max4
  }),
  mimeType: schema.string({
    min: 1,
    max: 255
  }),
  size: schema.number({
    int: true,
    min: 0,
    max: max2
  })
};

export const const_J6 = schema.object({
  attachmentId: schema.uuid(),
  name: schema.string(),
  mimeType: schema.string(),
  size: schema.number({
    min: 0
  }),
  kind: schema.optional(schema.oneOf(const_Qk))
});

const attachment = schema.object({
  ...const_X62,
  kind: schema.oneOf(const_Qk)
});

const error = schema.object({
  code: schema.oneOf(const_rl),
  message: schema.string(),
  detail: schema.nullable(schema.string()),
  retryable: schema.boolean(),
  hint: schema.nullable(schema.string())
});

const const_t8 = schema.object({
  ok: schema.literal(true),
  attachment
});

const const_n8 = schema.object({
  ok: schema.literal(false),
  error
});

export function fn_o8(arg) {
  const value = typeof arg == 'object' && arg !== null && arg.ok === true;
  return fn_Gc(value ? const_t8 : const_n8, arg);
}

const turnSummaryText = 'turn-summary';

const newSessionTaskText = 'new-session-task';

export const const_Yk = ['ask', 'new_session', 'here'];

const const_s8 = ['blocked', 'review', 'done'];

const const_a8 = ['waiting_approval', 'question', 'plan_approval', 'needs_input', 'error', 'limit', 'refusal', 'uncommitted_changes', 'pr_open', 'needs_review', 'completed', 'running', 'interrupted', 'disabled'];

const const_i8 = ['review_changes', 'commit_changes', 'check_failed_command', 'answer_question', 'retry_turn', 'continue_turn'];

const const_r8 = ['offered', 'started', 'failed', 'dismissed'];

const detail = schema.nullable(schema.string());

const const_l8 = ['end_turn', 'interrupted', 'error', 'max_turns', 'max_budget', 'max_tokens', 'refusal', 'other'];

export const const_sessionStatus = {
  'session.status': schema.object({
    status: schema.nullable(schema.oneOf(const_s8)),
    reason: schema.oneOf(const_a8),
    source: schema.literal('rules', 'model'),
    changedFiles: schema.nullable(schema.number({
      min: 0,
      int: true
    }))
  }),
  'turn.summary': schema.object({
    userMessageId: schema.nullable(schema.uuid()),
    messageId: schema.nullable(schema.uuid()),
    source: schema.literal('model', 'rules'),
    recap: schema.nullable(schema.string({
      max: 1000
    })),
    nextSteps: schema.array(schema.string({
      min: 1,
      max: 300
    }), {
      max: 3
    }),
    question: schema.optional(schema.nullable(schema.string({
      max: 1000
    }))),
    actions: schema.optional(schema.array(schema.string({
      min: 1,
      max: 300
    }), {
      max: 2
    })),
    facts: schema.object({
      stopReason: schema.oneOf(const_l8),
      durationMs: schema.nullable(schema.number({
        min: 0
      })),
      filesChanged: schema.array(schema.string({
        min: 1,
        max: 1000
      }), {
        max: 20
      }),
      filesChangedCount: schema.number({
        min: 0,
        int: true
      }),
      commandsRun: schema.number({
        min: 0,
        int: true
      }),
      commandsFailed: schema.number({
        min: 0,
        int: true
      }),
      toolErrors: schema.number({
        min: 0,
        int: true
      }),
      approvalsDenied: schema.number({
        min: 0,
        int: true
      })
    }),
    suggestions: schema.array(schema.object({
      key: schema.oneOf(const_i8),
      detail
    }), {
      max: 6
    })
  }),
  'task.spawned': schema.object({
    taskId: schema.uuid(),
    title: schema.string({
      min: 1,
      max: 200
    }),
    prompt: schema.string({
      min: 1,
      max: 8000
    }),
    status: schema.oneOf(const_r8),
    newSessionId: schema.nullable(schema.uuid()),
    mode: schema.oneOf(const_Yk),
    permissionMode: schema.nullable(schema.oneOf(PERMISSION_MODES)),
    error: detail
  })
};

export function fn_C2e(arg) {
  let value = arg;
  for (const item of [turnSummaryText, newSessionTaskText]) {
    value = value.replace(new RegExp(`<${item}(\\s[^>]*)?>[\\s\\S]*?(?:</${item}\\s*>|$)`, 'gi'), '');
  }
  const value2 = /<([a-z-]*)$/i.exec(value);
  return value2 && value2[1] !== undefined && [turnSummaryText, newSessionTaskText].some(item => item.startsWith(value2[1].toLowerCase())) && (value = value.slice(0, value2.index)), value.replace(/\s+$/, '');
}
