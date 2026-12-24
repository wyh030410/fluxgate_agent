import { schema } from "@/shared/lib/routes.js";
import { EFFORT_LEVELS, PERMISSION_MODES } from "@/shared/lib/deepReviewContracts.js";
import { const_JN2, const_KN2, const_Za, max } from "@/shared/lib/engineContracts.js";

const runnerEfforts = schema.array(schema.oneOf(EFFORT_LEVELS));

const const_e6 = schema.object({
  id: schema.string({
    min: 1,
    max: 200
  }),
  groupId: schema.optional(schema.nullable(schema.number({
    int: true
  }))),
  name: schema.string({
    min: 1,
    max: 200
  }),
  provider: schema.oneOf(const_Za),
  rawProvider: schema.optional(schema.nullable(schema.string({
    max: 100
  }))),
  priceLabel: schema.nullable(schema.string({
    max: 100
  })),
  sort: schema.number(),
  isDefault: schema.boolean()
});

const const_t6 = schema.object({
  collaborator: schema.array(schema.string({
    min: 1,
    max: 200
  }), {
    max: 50
  }),
  worker: schema.array(schema.string({
    min: 1,
    max: 200
  }), {
    max: 50
  })
});

export const runtimeConfig = schema.object({
  discussionRounds: schema.number({
    int: true,
    min: 1,
    max: 10
  }),
  consultTimeoutSeconds: schema.number({
    int: true,
    min: 10,
    max: 86400
  }),
  dispatchTimeoutSeconds: schema.number({
    int: true,
    min: 10,
    max: 86400
  }),
  maxParallelWorkers: schema.number({
    int: true,
    min: 1,
    max
  }),
  maxCallsPerTurn: schema.number({
    int: true,
    min: 1,
    max: 50
  }),
  maxCollaborators: schema.optional(schema.number({
    int: true,
    min: 1,
    max: 100
  })),
  maxWorkers: schema.optional(schema.number({
    int: true,
    min: 1,
    max: 100
  })),
  retryBackoffSeconds: schema.array(schema.number({
    min: 0,
    max: 3600
  }), {
    max: 10
  })
});

const const_n6 = schema.object({
  catalogRefreshSeconds: schema.number({
    int: true,
    min: 10,
    max: 86400
  }),
  collab: runtimeConfig,
  defaultTimezone: schema.optional(schema.string({
    min: 1,
    max: 100
  })),
  defaultEffort: schema.optional(schema.oneOf(EFFORT_LEVELS)),
  strings: schema.optional(schema.object({
    billingCard: schema.optional(schema.nullable(schema.string({
      max: 1000
    }))),
    collabFooter: schema.optional(schema.nullable(schema.string({
      max: 1000
    }))),
    rateLimitQueued: schema.optional(schema.nullable(schema.string({
      max: 1000
    }))),
    billingFooter: schema.optional(schema.nullable(schema.string({
      max: 1000
    }))),
    effortGuide: schema.optional(schema.nullable(schema.string({
      max: 2000
    }))),
    collabScenarioTip: schema.optional(schema.nullable(schema.string({
      max: 2000
    })))
  }))
});

const const_o6 = schema.object({
  id: schema.string({
    min: 1,
    max: 200
  }),
  label: schema.string({
    max: 200
  }),
  provider: schema.oneOf(const_Za),
  efforts: runnerEfforts,
  defaultEffort: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
  available: schema.boolean(),
  reason: schema.nullable(schema.string({
    max: 200
  })),
  isDefault: schema.boolean(),
  smallModel: schema.nullable(schema.string({
    max: 200
  })),
  baseModel: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  channelId: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 200
  }))),
  icon: schema.optional(schema.nullable(schema.string({
    min: 1,
    max: 100
  }))),
  sort: schema.optional(schema.nullable(schema.number())),
  capabilities: schema.optional(schema.object({
    vision: schema.nullable(schema.boolean()),
    pdf: schema.nullable(schema.boolean()),
    auto: schema.nullable(schema.boolean()),
    thinking: schema.object({
      kind: schema.oneOf(['unknown', 'unsupported', 'adaptive', 'fixed'])
    })
  })),
  review: schema.optional(schema.nullable(schema.object({
    source: schema.oneOf(['gateway_directory', 'verification']),
    revision: schema.string({
      max: 500
    }),
    evidence: schema.string({
      max: 500
    }),
    reviewedAt: schema.string({
      max: 64
    }),
    expiresAt: schema.string({
      max: 64
    })
  })))
});

export const const_s6 = schema.object({
  models: schema.nullable(schema.array(const_o6)),
  runnerEfforts,
  channels: schema.optional(schema.array(const_e6)),
  collabDefaults: schema.optional(schema.nullable(const_t6)),
  workbenchConfig: schema.optional(schema.nullable(const_n6))
});

export const const_a6 = schema.object({
  permissionMode: schema.oneOf(PERMISSION_MODES),
  permissionModeSource: schema.oneOf(const_JN2),
  model: schema.nullable(schema.string({
    min: 1,
    max: 200
  })),
  effort: schema.nullable(schema.oneOf(EFFORT_LEVELS))
});

export const const_i6 = ['leader', 'collaborator', 'worker'];

export const const_Xd = ['collaborator', 'worker'];

const const_r6 = 3;

const const_l6 = 10;

export const const_Nn2 = ['read_only', 'edit_worktree', 'edit_and_command', 'follow_leader'];

export const permission = 'read_only';

export const permission2 = 'edit_worktree';

const autoGrantCeiling = 'edit_worktree';

export const const_d6 = '工作台目前只按账户余额计费，不扣订阅额度';

export const const_u6 = 'Workbench usage is currently billed only to your account balance. Your subscription quota is unaffected.';

export const const_p6 = ['适合大型、复杂的任务：跨多个模块的功能、架构设计、重构，或需要独立复核的改动——多个模型分头讨论、并行干活，能少遗漏、提质量。', '简单或普通的小任务不建议开启：会额外调用多个模型，花费更高、等待更久，讨论和派活本身也有沟通成本，往往不如单个模型直接完成。'].join(`
`);

export const const_f6 = ['Best for large, complex tasks: multi-module features, architecture design, refactors, or changes needing independent review — multiple models discuss and work in parallel for higher quality and fewer blind spots.', 'Not recommended for simple or routine tasks: calling multiple models costs more and takes longer, and coordination overhead often makes a single model faster and better.'].join(`
`);

export const const_Qh = {
  enabled: false,
  members: [],
  autoGrantCeiling,
  discussionRounds: null,
  customized: false,
  dismissedRecommendations: []
};

export function fn_h6(arg, arg2 = {}) {
  const maxCollaborators = arg2.maxCollaborators ?? const_r6,
    maxWorkers = arg2.maxWorkers ?? const_l6,
    list = [];
  if (arg2.leaderCount !== undefined && arg2.leaderCount !== 1) {
    list.push({
      field: 'leader',
      reason: 'invalid_leader_count',
      message: 'Exactly 1 leader is required.'
    });
  }
  let count = 0,
    count2 = 0;
  const set25 = new Set();
  for (let count3 = 0; count3 < arg.length; count3++) {
    const value = arg[count3];
    if (value.role === 'collaborator') {
      count++;
    } else {
      if (value.role === 'worker') {
        count2++;
      } else {
        list.push({
          field: `members[${count3}].role`,
          reason: 'invalid_role',
          message: 'Member role must be collaborator or worker.'
        });
      }
    }
    if (!value.id || set25.has(value.id)) {
      list.push({
        field: `members[${count3}].id`,
        reason: 'duplicate_member_id',
        message: 'Each member must have a unique id.'
      });
    }
    if (value.id) {
      set25.add(value.id);
    }
    if (typeof value.model != 'string' || !value.model.trim()) {
      list.push({
        field: `members[${count3}].model`,
        reason: 'empty_model',
        message: 'Member model is required.'
      });
    }
    if (!const_Nn2.includes(value.permission)) {
      list.push({
        field: `members[${count3}].permission`,
        reason: 'invalid_permission',
        message: 'Invalid permission level.'
      });
    }
  }
  return count > maxCollaborators && list.push({
    field: 'members',
    reason: 'too_many_collaborators',
    message: `At most ${maxCollaborators} collaborators are allowed.`
  }), count2 > maxWorkers && list.push({
    field: 'members',
    reason: 'too_many_workers',
    message: `At most ${maxWorkers} workers are allowed.`
  }), arg2.discussionRounds !== undefined && arg2.discussionRounds !== null && (!Number.isInteger(arg2.discussionRounds) || arg2.discussionRounds < 1 || arg2.discussionRounds > 10) && list.push({
    field: 'discussionRounds',
    reason: 'invalid_discussion_rounds',
    message: 'discussionRounds must be an integer between 1 and 10.'
  }), list;
}

export function fn_xf(arg, arg2, arg3, arg4) {
  const value = arg3 && Array.isArray(arg3[arg]) && arg3[arg].length > 0 ? arg3[arg] : const_KN2[arg];
  if (!arg2 || arg2.length === 0) {
    const model = value[0];
    return model ? {
      model,
      channelId: null
    } : null;
  }
  const value2 = arg2.filter(item => item.available !== false),
    map5 = new Map();
  for (const item of arg4 ?? []) {
    map5.set(item.id, item.sort);
  }
  for (const item of value) {
    const value3 = item.trim();
    if (!value3) continue;
    const value4 = value2.find(item2 => item2.id === value3);
    if (value4) return {
      model: value4.id,
      channelId: value4.channelId ?? null
    };
    const value5 = value2.map((item2, idx) => ({
      m: item2,
      idx
    })).filter(({
      m: arg5
    }) => (arg5.baseModel ?? arg5.id) === value3);
    if (value5.length > 0) {
      value5.sort((value7, value8) => {
        const value9 = value7.m.channelId && map5.has(value7.m.channelId) ? map5.get(value7.m.channelId) : Number.POSITIVE_INFINITY,
          value10 = value8.m.channelId && map5.has(value8.m.channelId) ? map5.get(value8.m.channelId) : Number.POSITIVE_INFINITY;
        if (value9 !== value10) return value9 - value10;
        const value11 = typeof value7.m.sort == 'number' ? value7.m.sort : Number.POSITIVE_INFINITY,
          value12 = typeof value8.m.sort == 'number' ? value8.m.sort : Number.POSITIVE_INFINITY;
        return value11 !== value12 ? value11 - value12 : value7.idx - value8.idx;
      });
      const value6 = value5[0].m;
      return {
        model: value6.id,
        channelId: value6.channelId ?? null
      };
    }
  }
  return null;
}
