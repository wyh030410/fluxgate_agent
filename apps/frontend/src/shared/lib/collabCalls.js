import { isPlainObject, schema } from "@/shared/lib/routes.js";
import { EFFORT_LEVELS } from "@/shared/lib/deepReviewContracts.js";
import { const_Za, const_rl } from "@/shared/lib/engineContracts.js";
import { const_Nn2, const_Xd, fn_h6, runtimeConfig } from "@/shared/lib/modelRuntime.js";

const const_g6 = ['consult', 'dispatch', 'review'];

const const_b6 = ['queued', 'waiting_confirm', 'running', 'retrying', 'completed', 'failed', 'cancelled', 'timed_out'];

export const const_v6 = ['pending_user', 'agreed', 'adopted_collaborator', 'verified', 'rejected'];

export const const_y6 = ['reported', 'missing_report', 'user_decided'];

const const__6 = {
  pending_user: '待你拍板',
  agreed: '一致',
  adopted_collaborator: '采纳协作者',
  verified: '已核实',
  rejected: '不采纳'
};

function fn_li(arg) {
  return arg.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
}

export function fn_Wk(arg) {
  const value = arg.filter(item => item.status === 'pending_user'),
    value2 = arg.filter(item => item.status !== 'pending_user');
  return [...value, ...value2];
}

const const_w6 = '负责人方案';

export function fn_k6(arg) {
  const value = (arg ?? '').trim();
  return !value || value === const_w6 ? '—' : value;
}

export function fn_k2e(arg, arg2) {
  const value = fn_Wk(arg),
    list = [];
  if (arg2 && arg2.trim()) {
    list.push(`### ${arg2.trim()}`, '');
  }
  list.push('| 事项 | 领导者观点 | 协作者观点 | 结论 | 理由 / 依据 | 状态 |');
  list.push('|---|---|---|---|---|---|');
  for (const item of value) {
    const value2 = const__6[item.status] ?? item.status;
    list.push(`| ${fn_li(item.topic)} | ${fn_li(fn_k6(item.leaderView))} | ${fn_li(item.collaboratorView)} | ${fn_li(item.conclusion)} | ${fn_li(item.reason)} | ${fn_li(value2)} |`);
  }
  return list.join(`
`);
}

export const const_S62 = ['pending_approval', 'active', 'denied', 'revoked', 'superseded'];

export const reason = schema.string();

export const channelName = schema.nullable(schema.string());

export const costUsd = schema.nullable(schema.number());

export const sessionId = schema.uuid();

const const_C6 = schema.object({
  id: schema.string({
    min: 1,
    max: 100
  }),
  role: schema.oneOf(const_Xd),
  model: schema.string({
    min: 1,
    max: 200
  }),
  channelId: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  permission: schema.oneOf(const_Nn2),
  name: schema.optional(schema.nullable(schema.string({
    max: 100
  }))),
  identity: schema.optional(schema.nullable(schema.string({
    max: 2000
  })))
});

const members = (arg, arg2) => {
  const value = schema.array(const_C6, {
    max: 200
  })(arg, arg2);
  if (value) return value;
  const value2 = fn_h6(arg, {
    maxCollaborators: 100,
    maxWorkers: 100
  });
  return value2.length > 0 ? `${arg2}: ${value2[0].message}` : null;
};

const const_T62 = schema.object({
  model: schema.nullable(schema.string({
    min: 1,
    max: 200
  })),
  channelId: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  effort: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
  name: schema.optional(schema.nullable(schema.string({
    max: 100
  }))),
  identity: schema.optional(schema.nullable(schema.string({
    max: 2000
  })))
});

const const_x6 = schema.object({
  model: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  channelId: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  effort: schema.optional(schema.nullable(schema.oneOf(EFFORT_LEVELS))),
  name: schema.optional(schema.nullable(schema.string({
    max: 100
  }))),
  identity: schema.optional(schema.nullable(schema.string({
    max: 2000
  })))
});

export const check = schema.object({
  enabled: schema.boolean(),
  members,
  autoGrantCeiling: schema.oneOf(const_Nn2),
  discussionRounds: schema.optional(schema.nullable(schema.number({
    int: true,
    min: 1,
    max: 10
  }))),
  customized: schema.optional(schema.boolean()),
  dismissedRecommendations: schema.optional(schema.array(schema.string({
    min: 1,
    max: 200
  }), {
    max: 50
  }))
});

export const defaults2 = (arg, arg2) => isPlainObject(arg) ? schema.object({
  enabled: schema.optional(schema.boolean()),
  members: schema.optional(members),
  autoGrantCeiling: schema.optional(schema.oneOf(const_Nn2)),
  discussionRounds: schema.optional(schema.nullable(schema.number({
    int: true,
    min: 1,
    max: 10
  }))),
  customized: schema.optional(schema.boolean()),
  dismissedRecommendations: schema.optional(schema.array(schema.string({
    min: 1,
    max: 200
  }), {
    max: 50
  }))
})(arg, arg2) : `${arg2}: expected object`;

export const const_I62 = schema.object({
  enabled: schema.boolean(),
  leader: schema.optional(const_T62),
  members,
  autoGrantCeiling: schema.oneOf(const_Nn2),
  discussionRounds: schema.optional(schema.nullable(schema.number({
    int: true,
    min: 1,
    max: 10
  })))
});

export const config = (arg, arg2) => isPlainObject(arg) ? schema.object({
  enabled: schema.optional(schema.boolean()),
  leader: schema.optional(const_x6),
  members: schema.optional(members),
  autoGrantCeiling: schema.optional(schema.oneOf(const_Nn2)),
  discussionRounds: schema.optional(schema.nullable(schema.number({
    int: true,
    min: 1,
    max: 10
  })))
})(arg, arg2) : `${arg2}: expected object`;

const const_P62 = schema.object({
  code: schema.oneOf(const_rl),
  message: reason,
  detail: channelName,
  retryable: schema.boolean(),
  hint: channelName,
  fields: schema.optional(schema.array(schema.object({
    field: reason,
    reason
  }), {
    max: 100
  }))
});

const const_S63 = schema.object({
  id: schema.string({
    min: 1,
    max: 100
  }),
  role: schema.oneOf(const_Xd),
  model: schema.string({
    min: 1,
    max: 200
  }),
  channelId: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  permission: schema.oneOf(const_Nn2),
  name: schema.optional(schema.nullable(schema.string({
    max: 100
  }))),
  identity: schema.optional(schema.nullable(schema.string({
    max: 2000
  }))),
  label: reason,
  baseModel: reason,
  provider: schema.oneOf(const_Za),
  channelName,
  priceLabel: channelName,
  icon: channelName,
  efforts: schema.array(schema.oneOf(EFFORT_LEVELS)),
  available: schema.boolean(),
  unavailableReason: channelName,
  effectivePermission: schema.oneOf(const_Nn2),
  elevatedFrom: schema.nullable(schema.oneOf(const_Nn2)),
  activeGrantId: schema.nullable(sessionId)
});

const leader = schema.object({
  model: channelName,
  label: reason,
  baseModel: channelName,
  provider: schema.oneOf(const_Za),
  channelId: channelName,
  channelName,
  priceLabel: channelName,
  icon: channelName,
  effort: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
  efforts: schema.array(schema.oneOf(EFFORT_LEVELS)),
  available: schema.boolean(),
  unavailableReason: channelName,
  name: channelName,
  identity: channelName
});

export const config2 = schema.object({
  sessionId,
  enabled: schema.boolean(),
  leader,
  members: schema.array(const_S63, {
    max: 200
  }),
  autoGrantCeiling: schema.oneOf(const_Nn2),
  discussionRounds: schema.number({
    int: true,
    min: 1,
    max: 10
  }),
  hasUnavailableModels: schema.boolean(),
  recommendedCollaborator: schema.nullable(schema.object({
    modelId: schema.string({
      min: 1,
      max: 200
    }),
    label: reason,
    provider: schema.oneOf(const_Za)
  })),
  billingFooterText: reason,
  runtimeConfig
});

const const_D62 = schema.object({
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
});

const const_L62 = schema.object({
  summary: reason,
  worktreePath: channelName,
  branch: channelName,
  changedFiles: schema.array(schema.object({
    path: reason,
    status: reason,
    additions: schema.nullable(schema.number({
      int: true,
      min: 0
    })),
    deletions: schema.nullable(schema.number({
      int: true,
      min: 0
    }))
  })),
  testSummary: channelName,
  reviewFindings: schema.optional(schema.array(schema.object({
    severity: schema.literal('must_fix', 'suggestion'),
    title: reason,
    detail: reason,
    file: schema.optional(channelName)
  }))),
  reviewPassed: schema.optional(schema.nullable(schema.boolean()))
});

export const call = schema.object({
  id: sessionId,
  accountId: schema.account(),
  sessionId,
  turnId: schema.nullable(sessionId),
  toolUseId: channelName,
  kind: schema.oneOf(const_g6),
  role: schema.oneOf(const_Xd),
  memberId: schema.string({
    min: 1,
    max: 100
  }),
  memberName: channelName,
  model: schema.string({
    min: 1,
    max: 200
  }),
  modelLabel: channelName,
  provider: schema.oneOf(const_Za),
  channelId: channelName,
  channelName,
  permission: schema.oneOf(const_Nn2),
  effort: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
  effortAdjustedFrom: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
  round: schema.number({
    int: true,
    min: 1
  }),
  topic: channelName,
  prompt: reason,
  userPrompt: channelName,
  background: channelName,
  acceptance: channelName,
  files: schema.array(reason),
  worktreeMode: schema.literal('auto', 'project_dir'),
  childSessionId: schema.nullable(sessionId),
  childHref: channelName,
  status: schema.oneOf(const_b6),
  queuePosition: schema.nullable(schema.number({
    int: true,
    min: 1
  })),
  retryCount: schema.number({
    int: true,
    min: 0
  }),
  maxRetries: schema.number({
    int: true,
    min: 0
  }),
  nextRetryAt: schema.nullable(schema.iso()),
  durationMs: costUsd,
  usage: schema.nullable(const_D62),
  responseText: channelName,
  workerResult: schema.nullable(const_L62),
  error: schema.nullable(const_P62),
  canRetry: schema.boolean(),
  needsUserDecision: schema.optional(schema.boolean()),
  userDecision: schema.optional(schema.nullable(schema.literal('accept_anyway', 'continue_fix', 'stop'))),
  taskId: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  reusedSession: schema.optional(schema.boolean()),
  resumeFallbackReason: schema.optional(schema.nullable(schema.string({
    max: 1000
  }))),
  awaitingApproval: schema.optional(schema.nullable(schema.object({
    count: schema.number({
      int: true,
      min: 1
    }),
    toolName: schema.string({
      min: 1,
      max: 200
    }),
    risk: schema.nullable(schema.literal('dangerous', 'outside_workspace')),
    since: schema.iso()
  }))),
  createdAt: schema.iso(),
  updatedAt: schema.iso(),
  startedAt: schema.nullable(schema.iso()),
  completedAt: schema.nullable(schema.iso())
});
