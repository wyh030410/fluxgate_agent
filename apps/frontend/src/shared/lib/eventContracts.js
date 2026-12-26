import { schema } from "@/shared/lib/routes.js";
import { EFFORT_LEVELS, PERMISSION_MODES, const_DN2, const_LN, const_Nk, const_deepReviewUpdated, const_deepReviewUpdated2 } from "@/shared/lib/deepReviewContracts.js";
import { const_crossSessionMessage } from "@/shared/lib/sessionContracts.js";
import { const_computerUseActivity, const_rl } from "@/shared/lib/engineContracts.js";
import { const_I62 } from "@/shared/lib/collabCalls.js";
import { const_J6, const_Xh, const_collabConfigUpdated, const_collabConfigUpdated2, const_sessionStatus } from "@/shared/lib/collabConfig.js";

const const_c8 = ['old', 'new'];

const const_d8 = ['running', 'completed', 'no_changes', 'failed'];

const const_u8 = ['high', 'medium', 'low', 'info'];

export const const_p8 = schema.object({
  id: schema.optional(schema.uuid()),
  filePath: schema.string({
    min: 1,
    max: 1000
  }),
  side: schema.optional(schema.oneOf(const_c8)),
  lineNumber: schema.optional(schema.nullable(schema.number({
    int: true,
    min: 1
  }))),
  endLineNumber: schema.optional(schema.nullable(schema.number({
    int: true,
    min: 1
  }))),
  severity: schema.optional(schema.oneOf(const_u8)),
  title: schema.string({
    min: 1,
    max: 500
  }),
  description: schema.string({
    min: 1,
    max: 20000
  }),
  suggestion: schema.optional(schema.nullable(schema.string({
    max: 20000
  }))),
  codeSnippet: schema.optional(schema.nullable(schema.string({
    max: 20000
  })))
});

const reviewUpdated = schema.object({
  reviewId: schema.uuid(),
  reviewScope: schema.literal('local'),
  isCloudService: schema.literal(false),
  status: schema.oneOf(const_d8),
  isEmptyDiff: schema.boolean(),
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
    })
  })
});

export const const_Xk = ['idle', 'starting', 'running', 'waiting_approval', 'stopping', 'error', 'archived'];

export const const_Jk = ['desktop', 'web', 'remote', 'automation', 'system'];

export const max5 = 100;

const max6 = 500;

const const_h8 = ['added', 'modified', 'deleted', 'renamed'];

const const_m8 = ['added', 'modified', 'deleted', 'renamed', 'binary'];

const const_g8 = ['starting', 'running', 'stopped', 'failed'];

const const_b8 = ['not_git_repository', 'repo_has_no_commits', 'repo_untrusted', 'git_unavailable'];

const const_v8 = ['unapproved_site', 'classifier_fallback', 'external_write'];

const const_nv = ['idle', 'running', 'closed'];

const const_y8 = ['user', 'app_exit', 'main_archived', 'engine_failed'];

export const const_turnStarted = ['turn.started', 'turn.completed', 'assistant.delta', 'assistant.message', 'thinking.delta', 'thinking.message', 'tool.started', 'tool.input', 'tool.result', 'message.retracted', 'error', 'notification', 'engine.retry'];

const const_w8 = ['end_turn', 'interrupted', 'error', 'max_turns', 'max_budget', 'max_tokens', 'refusal', 'other'];

const const_k8 = ['model', 'effort', 'permissionMode', 'authMode', 'thinking', 'ultracode', 'additionalDirectories', 'collabConfig'];

const const_sessionCreated = {
  ...const_computerUseActivity,
  ...const_deepReviewUpdated2,
  ...const_collabConfigUpdated2,
  'session.created': {
    durable: true,
    fromRunner: false
  },
  'session.state': {
    durable: true,
    fromRunner: false
  },
  'session.renamed': {
    durable: true,
    fromRunner: false
  },
  'conversation.reset': {
    durable: true,
    fromRunner: false
  },
  'session.config': {
    durable: true,
    fromRunner: false
  },
  'engine.ready': {
    durable: true,
    fromRunner: true
  },
  'engine.commands': {
    durable: true,
    fromRunner: true
  },
  'mcp.status': {
    durable: false,
    fromRunner: true
  },
  'engine.retry': {
    durable: false,
    fromRunner: true
  },
  'engine.exited': {
    durable: true,
    fromRunner: true
  },
  'message.retracted': {
    durable: true,
    fromRunner: true
  },
  'loop.updated': {
    durable: true,
    fromRunner: false
  },
  'goal.updated': {
    durable: true,
    fromRunner: true
  },
  'turn.started': {
    durable: true,
    fromRunner: true
  },
  'turn.completed': {
    durable: true,
    fromRunner: true
  },
  'message.user': {
    durable: true,
    fromRunner: false
  },
  'message.delivered': {
    durable: true,
    fromRunner: true
  },
  'queue.updated': {
    durable: true,
    fromRunner: false
  },
  'assistant.delta': {
    durable: false,
    fromRunner: true
  },
  'assistant.message': {
    durable: true,
    fromRunner: true
  },
  'thinking.delta': {
    durable: false,
    fromRunner: true
  },
  'thinking.message': {
    durable: true,
    fromRunner: true
  },
  'tool.started': {
    durable: true,
    fromRunner: true
  },
  'tool.input': {
    durable: true,
    fromRunner: true
  },
  'tool.progress': {
    durable: false,
    fromRunner: true
  },
  'tool.result': {
    durable: true,
    fromRunner: true
  },
  'tool.denied': {
    durable: true,
    fromRunner: true
  },
  'permission.requested': {
    durable: true,
    fromRunner: true
  },
  'permission.resolved': {
    durable: true,
    fromRunner: true
  },
  'tasks.updated': {
    durable: true,
    fromRunner: true
  },
  'subagent.started': {
    durable: true,
    fromRunner: true
  },
  'subagent.output': {
    durable: false,
    fromRunner: true
  },
  'subagent.ended': {
    durable: true,
    fromRunner: true
  },
  'background.task': {
    durable: true,
    fromRunner: true
  },
  'context.usage': {
    durable: true,
    fromRunner: true
  },
  'context.compaction': {
    durable: true,
    fromRunner: true
  },
  'prompt.suggestion': {
    durable: false,
    fromRunner: true
  },
  'workspace.changed': {
    durable: false,
    fromRunner: false
  },
  'diff.stats': {
    durable: true,
    fromRunner: false
  },
  'preview.server': {
    durable: true,
    fromRunner: false
  },
  'page.opened': {
    durable: true,
    fromRunner: false
  },
  'file.shown': {
    durable: true,
    fromRunner: false
  },
  'file.edited': {
    durable: true,
    fromRunner: false
  },
  'tool.writing': {
    durable: false,
    fromRunner: true
  },
  'side.created': {
    durable: false,
    fromRunner: false
  },
  'side.state': {
    durable: false,
    fromRunner: false
  },
  'side.message': {
    durable: false,
    fromRunner: false
  },
  'side.output': {
    durable: false,
    fromRunner: false
  },
  'side.closed': {
    durable: false,
    fromRunner: false
  },
  error: {
    durable: true,
    fromRunner: true
  },
  notification: {
    durable: true,
    fromRunner: true
  },
  'shell.command': {
    durable: true,
    fromRunner: false
  },
  'review.updated': {
    durable: true,
    fromRunner: false
  },
  'session.status': {
    durable: true,
    fromRunner: false
  },
  'turn.summary': {
    durable: true,
    fromRunner: false
  },
  'task.spawned': {
    durable: true,
    fromRunner: false
  }
};

export function fn_C8(arg) {
  return typeof arg == 'string' && Object.hasOwn(const_sessionCreated, arg);
}

const cwd = schema.string();

const parentToolUseId = schema.nullable(schema.string());

const durationApiMs = schema.nullable(schema.number());

const httpStatus = schema.nullable(schema.number({
  int: true,
  min: 0
}));

const slashCommands = schema.array(schema.string());

const client = schema.object({
  clientId: parentToolUseId,
  kind: schema.oneOf(const_Jk)
});

const const_T82 = schema.object({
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
  })
});

export const const_Zk = schema.object({
  path: schema.string({
    min: 1,
    max: 1000
  }),
  line: schema.number({
    int: true,
    min: 1
  }),
  endLine: schema.nullable(schema.number({
    int: true,
    min: 1
  })),
  side: schema.literal('old', 'new'),
  text: schema.string({
    min: 1,
    max: 10000
  }),
  version: schema.nullable(schema.string({
    max: 200
  }))
});

const usage2 = schema.nullable(schema.object({
  totalTokens: schema.number({
    min: 0
  }),
  toolUses: schema.number({
    min: 0
  }),
  durationMs: schema.number({
    min: 0
  })
}));

const const_sv = {
  code: schema.oneOf(const_rl),
  message: cwd,
  detail: parentToolUseId,
  retryable: schema.boolean(),
  hint: parentToolUseId,
  fields: schema.optional(schema.array(schema.object({
    field: cwd,
    reason: cwd
  }), {
    max: 100
  }))
};

const const_iv = schema.object({
  path: schema.string({
    min: 1
  })
});

const state = schema.oneOf(const_Xk);

export const const_sessionCreated2 = {
  ...const_crossSessionMessage,
  ...const_deepReviewUpdated,
  ...const_collabConfigUpdated,
  'session.created': schema.object({
    sshEnvironmentId: schema.optional(schema.nullable(schema.uuid())),
    startedBySessionId: schema.optional(schema.nullable(schema.uuid())),
    role: schema.optional(schema.literal('lead', 'side', 'normal')),
    leadSessionId: schema.optional(schema.nullable(schema.uuid())),
    parentSessionId: schema.optional(schema.nullable(schema.uuid())),
    resolved: schema.optional(schema.nullable(schema.object({
      at: schema.iso(),
      by: schema.literal('lead', 'user', 'host'),
      summary: cwd
    }))),
    scheduleTrigger: schema.optional(schema.nullable(schema.object({
      scheduleId: schema.uuid(),
      runId: schema.uuid()
    }))),
    projectId: schema.uuid(),
    title: cwd,
    cwd,
    model: parentToolUseId,
    effort: schema.nullable(schema.oneOf(EFFORT_LEVELS)),
    permissionMode: schema.oneOf(PERMISSION_MODES),
    authMode: schema.oneOf(const_Xh),
    runnerKind: schema.string({
      min: 1
    }),
    promptAdditions: schema.object({
      enabled: schema.boolean(),
      version: httpStatus
    }),
    forkedFrom: schema.nullable(schema.object({
      sessionId: schema.uuid(),
      messageId: schema.uuid()
    })),
    agent: schema.optional(parentToolUseId),
    additionalDirectories: schema.optional(schema.array(schema.string({
      min: 1
    }), {
      max: 64
    })),
    worktreePath: schema.optional(parentToolUseId),
    branch: schema.optional(parentToolUseId),
    baseRef: schema.optional(parentToolUseId),
    worktreeNotice: schema.optional(schema.nullable(schema.oneOf(const_b8))),
    noFolder: schema.optional(schema.boolean()),
    collabConfig: schema.optional(schema.nullable(const_I62))
  }),
  'session.state': schema.object({
    state,
    previous: schema.nullable(state),
    reason: parentToolUseId
  }),
  'session.renamed': schema.object({
    title: cwd,
    source: schema.literal('user', 'auto')
  }),
  'conversation.reset': schema.object({
    resetId: schema.uuid(),
    action: schema.literal('clear', 'rewind', 'summarize', 'undo', 'redo'),
    direction: schema.optional(schema.literal('from', 'up_to')),
    summary: schema.optional(schema.string()),
    messageId: schema.nullable(schema.uuid()),
    trigger: parentToolUseId,
    files: schema.nullable(schema.object({
      changed: schema.number({
        int: true,
        min: 0
      })
    })),
    previousTitle: parentToolUseId
  }),
  'session.config': schema.object({
    field: schema.oneOf(const_k8),
    value: parentToolUseId,
    previous: parentToolUseId,
    phase: schema.literal('requested', 'applied', 'rejected'),
    commandId: schema.nullable(schema.uuid()),
    error: schema.nullable(schema.object(const_sv))
  }),
  'engine.ready': schema.object({
    engineSessionId: schema.string({
      min: 1
    }),
    engineVersion: parentToolUseId,
    model: parentToolUseId,
    permissionMode: parentToolUseId,
    cwd,
    tools: slashCommands,
    slashCommands,
    skills: slashCommands,
    agents: slashCommands,
    mcpServers: schema.array(schema.object({
      name: cwd,
      status: cwd
    })),
    capabilities: slashCommands,
    memoryFiles: schema.optional(schema.array(schema.object({
      path: cwd,
      memoryType: cwd,
      loadReason: cwd
    })))
  }),
  'mcp.status': schema.object({
    servers: schema.array(schema.object({
      name: cwd,
      status: cwd,
      error: parentToolUseId,
      tools: schema.array(schema.object({
        name: cwd,
        description: parentToolUseId,
        readOnly: schema.optional(schema.boolean()),
        destructive: schema.optional(schema.boolean())
      }), {
        max: 500
      })
    }), {
      max: 200
    })
  }),
  'engine.commands': schema.object({
    commands: schema.array(schema.object({
      name: schema.string({
        min: 1,
        max: 200
      }),
      description: schema.string({
        max: 400
      }),
      argumentHint: schema.string({
        max: 200
      }),
      aliases: schema.array(schema.string({
        max: 200
      }), {
        max: 20
      }),
      builtin: schema.boolean()
    }), {
      max: 500
    })
  }),
  'engine.retry': schema.object({
    attempt: schema.number({
      int: true,
      min: 0
    }),
    maxRetries: schema.number({
      int: true,
      min: 0
    }),
    delayMs: schema.number({
      min: 0
    }),
    httpStatus,
    code: schema.oneOf(const_rl),
    noResponse: schema.optional(schema.boolean())
  }),
  'message.retracted': schema.object({
    blocks: schema.array(schema.object({
      messageId: schema.uuid(),
      blockIndex: schema.number({
        int: true,
        min: 0
      })
    }), {
      max: 5000
    }),
    toolUseIds: schema.array(schema.string({
      min: 1
    }), {
      max: 5000
    })
  }),
  'loop.updated': schema.object({
    loop: schema.nullable(schema.object({
      prompt: schema.string(),
      everyMinutes: schema.nullable(schema.number({
        int: true,
        min: 1
      })),
      rounds: schema.number({
        int: true,
        min: 0
      }),
      nextAt: parentToolUseId,
      note: parentToolUseId
    })),
    reason: schema.string()
  }),
  'goal.updated': schema.object({
    goal: schema.nullable(schema.object({
      condition: schema.string({
        min: 1,
        max: 2000
      }),
      iterations: schema.number({
        int: true,
        min: 0
      }),
      lastReason: schema.nullable(schema.string({
        max: 2000
      }))
    }))
  }),
  'engine.exited': schema.object({
    reason: schema.literal('closed', 'crashed', 'killed'),
    exitCode: schema.nullable(schema.number({
      int: true
    })),
    signal: parentToolUseId
  }),
  'turn.started': schema.object({
    trigger: schema.literal('user', 'steer', 'engine'),
    userMessageId: schema.nullable(schema.uuid())
  }),
  'turn.completed': schema.object({
    stopReason: schema.oneOf(const_w8),
    durationMs: durationApiMs,
    durationApiMs,
    numTurns: httpStatus,
    usage: schema.nullable(const_T82),
    costUsd: durationApiMs,
    errorCode: schema.nullable(schema.oneOf(const_rl))
  }),
  'message.user': schema.object({
    messageId: schema.uuid(),
    text: cwd,
    attachments: schema.array(const_J6, {
      max: 50
    }),
    mentions: schema.array(const_iv, {
      max: 200
    }),
    delivery: schema.literal('turn', 'steer'),
    priority: schema.nullable(schema.oneOf(const_Nk)),
    status: schema.literal('sent', 'queued'),
    client,
    queueItemId: schema.nullable(schema.uuid()),
    diffComments: schema.optional(schema.array(const_Zk, {
      max: max5
    }))
  }),
  'message.delivered': schema.object({
    messageId: schema.uuid()
  }),
  'queue.updated': schema.object({
    items: schema.array(schema.object({
      itemId: schema.uuid(),
      text: cwd,
      attachments: schema.array(const_J6, {
        max: 50
      }),
      mentions: schema.array(const_iv, {
        max: 200
      }),
      createdAt: schema.iso(),
      client
    }), {
      max: 100
    }),
    reason: schema.literal('added', 'updated', 'removed', 'sent')
  }),
  'assistant.delta': schema.object({
    messageId: schema.uuid(),
    blockIndex: schema.number({
      int: true,
      min: 0
    }),
    text: cwd
  }),
  'assistant.message': schema.object({
    messageId: schema.uuid(),
    blockIndex: schema.number({
      int: true,
      min: 0
    }),
    text: cwd,
    model: parentToolUseId,
    parentToolUseId,
    engineRef: parentToolUseId
  }),
  'thinking.delta': schema.object({
    messageId: schema.uuid(),
    blockIndex: schema.number({
      int: true,
      min: 0
    }),
    text: cwd
  }),
  'thinking.message': schema.object({
    messageId: schema.uuid(),
    blockIndex: schema.number({
      int: true,
      min: 0
    }),
    text: cwd,
    parentToolUseId
  }),
  'tool.started': schema.object({
    toolUseId: schema.string({
      min: 1
    }),
    name: schema.string({
      min: 1
    }),
    messageId: schema.nullable(schema.uuid()),
    parentToolUseId
  }),
  'tool.input': schema.object({
    toolUseId: schema.string({
      min: 1
    }),
    name: schema.string({
      min: 1
    }),
    input: schema.json(),
    parentToolUseId
  }),
  'tool.progress': schema.object({
    toolUseId: schema.string({
      min: 1
    }),
    elapsedSeconds: schema.number({
      min: 0
    })
  }),
  'tool.result': schema.object({
    toolUseId: schema.string({
      min: 1
    }),
    isError: schema.boolean(),
    content: cwd,
    truncated: schema.boolean(),
    parentToolUseId,
    diff: schema.optional(schema.array(schema.object({
      oldStart: schema.number({
        min: 0
      }),
      newStart: schema.number({
        min: 0
      }),
      lines: schema.array(cwd)
    }))),
    images: schema.optional(schema.array(schema.object({
      attachmentId: schema.uuid(),
      name: cwd,
      mimeType: cwd,
      size: schema.number({
        min: 0
      })
    })))
  }),
  'tool.denied': schema.object({
    toolUseId: schema.string({
      min: 1
    }),
    toolName: cwd,
    reasonType: parentToolUseId,
    reasonCode: parentToolUseId,
    reason: schema.nullable(schema.string({
      max: 2000
    })),
    message: schema.string({
      max: 4000
    }),
    agentId: parentToolUseId,
    cwd: schema.optional(schema.string()),
    allowedBy: schema.optional(schema.uuid())
  }),
  'permission.requested': schema.object({
    requestId: schema.uuid(),
    kind: schema.oneOf(const_DN2),
    toolName: schema.string({
      min: 1
    }),
    toolUseId: parentToolUseId,
    input: schema.json(),
    title: parentToolUseId,
    description: parentToolUseId,
    blockedPath: parentToolUseId,
    decisionReason: parentToolUseId,
    suggestions: slashCommands,
    risk: schema.optional(schema.oneOf(const_LN)),
    riskReason: schema.optional(schema.string({
      max: 2000
    })),
    site: schema.optional(schema.string({
      min: 1,
      max: 255
    })),
    siteReason: schema.optional(schema.oneOf(const_v8)),
    siteScopes: schema.optional(schema.array(schema.literal('once', 'session', 'always'), {
      max: 2
    })),
    alwaysRules: schema.optional(schema.nullable(slashCommands)),
    sessionGrant: schema.optional(schema.nullable(schema.oneOf(['acceptEdits']))),
    folderGrant: schema.optional(parentToolUseId),
    sessionMode: schema.optional(schema.nullable(schema.oneOf(['acceptEdits']))),
    suppressAlways: schema.optional(schema.boolean()),
    defaultToNo: schema.optional(schema.boolean()),
    askRule: schema.optional(parentToolUseId),
    decisionReasonType: schema.optional(parentToolUseId),
    agentId: schema.optional(parentToolUseId),
    mcpServer: schema.optional(schema.nullable(schema.object({
      name: cwd,
      source: cwd
    })))
  }),
  'permission.resolved': schema.object({
    requestId: schema.uuid(),
    decision: schema.literal('allow', 'deny', 'cancelled'),
    scope: schema.literal('once', 'session', 'always', null),
    resolvedBy: client,
    resolvedAt: schema.iso(),
    reason: schema.literal('answered', 'rule', 'mode', 'interrupted', 'session_closed', 'engine_cancelled'),
    rules: slashCommands,
    message: parentToolUseId,
    answers: schema.optional(schema.record(schema.string({
      max: 10000
    }))),
    response: schema.optional(schema.string({
      max: 10000
    }))
  }),
  'tasks.updated': schema.object({
    items: schema.array(schema.object({
      id: cwd,
      content: cwd,
      activeForm: parentToolUseId,
      status: schema.literal('pending', 'in_progress', 'completed')
    }), {
      max: 500
    }),
    toolUseId: schema.optional(parentToolUseId),
    tokens: schema.optional(schema.nullable(schema.number({
      min: 0
    })))
  }),
  'subagent.started': schema.object({
    taskId: schema.string({
      min: 1
    }),
    toolUseId: parentToolUseId,
    description: cwd,
    subagentType: parentToolUseId,
    background: schema.boolean(),
    parentTaskId: parentToolUseId
  }),
  'subagent.output': schema.object({
    taskId: schema.string({
      min: 1
    }),
    summary: parentToolUseId,
    lastToolName: parentToolUseId,
    usage: usage2
  }),
  'subagent.ended': schema.object({
    taskId: schema.string({
      min: 1
    }),
    status: schema.literal('completed', 'failed', 'stopped'),
    summary: parentToolUseId,
    outputFile: parentToolUseId,
    usage: usage2
  }),
  'background.task': schema.object({
    taskId: schema.string({
      min: 1
    }),
    taskType: schema.literal('shell', 'workflow', 'other'),
    status: schema.literal('running', 'completed', 'failed', 'stopped'),
    description: cwd,
    toolUseId: parentToolUseId,
    outputFile: parentToolUseId,
    parentTaskId: schema.optional(parentToolUseId)
  }),
  'context.usage': schema.object({
    usedTokens: schema.nullable(schema.number({
      min: 0
    })),
    contextWindow: schema.nullable(schema.number({
      min: 0
    })),
    percent: schema.nullable(schema.number({
      min: 0
    })),
    categories: schema.array(schema.object({
      name: cwd,
      tokens: schema.number({
        min: 0
      }),
      id: schema.optional(cwd),
      kind: schema.optional(cwd)
    })),
    source: schema.literal('turn', 'engine_report'),
    autoCompact: schema.optional(schema.boolean()),
    compactAt: schema.optional(schema.nullable(schema.number({ min: 0 }))),
    groups: schema.optional(schema.array(schema.object({
      id: cwd,
      count: schema.number({ min: 0 }),
      items: schema.array(schema.object({ name: cwd, tokens: schema.number({ min: 0 }), count: schema.optional(schema.number({ min: 0 })) }))
    })))
  }),
  'context.compaction': schema.object({
    phase: schema.literal('started', 'completed', 'failed'),
    trigger: schema.literal('auto', 'manual'),
    preTokens: schema.nullable(schema.number({
      min: 0
    })),
    postTokens: schema.nullable(schema.number({
      min: 0
    })),
    error: parentToolUseId
  }),
  'prompt.suggestion': schema.object({
    text: cwd
  }),
  'workspace.changed': schema.object({
    changes: schema.array(schema.object({
      path: schema.string({
        min: 1
      }),
      change: schema.oneOf(const_h8),
      oldPath: parentToolUseId
    }), {
      max: max6
    }),
    truncated: schema.boolean(),
    source: schema.literal('watch', 'tool', 'git')
  }),
  'diff.stats': schema.object({
    baseRef: parentToolUseId,
    branch: schema.optional(parentToolUseId),
    files: schema.array(schema.object({
      path: schema.string({
        min: 1
      }),
      oldPath: parentToolUseId,
      status: schema.oneOf(const_m8),
      additions: schema.nullable(schema.number({
        int: true,
        min: 0
      })),
      deletions: schema.nullable(schema.number({
        int: true,
        min: 0
      })),
      version: schema.optional(schema.nullable(schema.string({
        max: 200
      })))
    }), {
      max: max6
    }),
    totals: schema.object({
      files: schema.number({
        int: true,
        min: 0
      }),
      additions: schema.number({
        int: true,
        min: 0
      }),
      deletions: schema.number({
        int: true,
        min: 0
      })
    }),
    truncated: schema.boolean(),
    version: schema.optional(schema.nullable(schema.string({
      max: 200
    })))
  }),
  'preview.server': schema.object({
    serverId: schema.string({
      min: 1,
      max: 200
    }),
    status: schema.oneOf(const_g8),
    url: schema.nullable(schema.string({
      max: 2000
    })),
    port: schema.nullable(schema.number({
      int: true,
      min: 1,
      max: 65535
    })),
    command: parentToolUseId,
    source: schema.literal('engine', 'user'),
    exitCode: schema.nullable(schema.number({
      int: true
    })),
    name: schema.optional(schema.nullable(schema.string({
      max: 200
    }))),
    error: schema.optional(schema.nullable(schema.string({
      max: 2000
    }))),
    preferredPort: schema.optional(schema.nullable(schema.number({
      int: true,
      min: 1,
      max: 65535
    }))),
    attached: schema.optional(schema.boolean()),
    toolUseId: schema.optional(parentToolUseId)
  }),
  'file.edited': schema.object({ path: schema.string({ min: 1, max: 4000 }), seen: schema.boolean(), toolUseId: schema.optional(parentToolUseId) }),
  'tool.writing': schema.object({
    toolUseId: schema.string({ min: 1, max: 200 }),
    path: schema.string({ min: 1, max: 4000 }),
    offset: schema.number({ int: true, min: 0 }),
    text: schema.string()
  }),
  'file.shown': schema.object({
    toolUseId: parentToolUseId,
    as: schema.oneOf(['files', 'document']),
    title: schema.nullable(schema.string({ max: 200 })),
    caption: schema.nullable(schema.string({ max: 500 })),
    files: schema.array(schema.object({
      path: schema.string({ min: 1, max: 4000 }),
      name: schema.string({ min: 1, max: 260 }),
      size: schema.nullable(schema.number({ int: true, min: 0 })),
      image: schema.nullable(schema.object({
        attachmentId: schema.uuid(),
        name: cwd,
        mimeType: cwd,
        size: schema.number({
          min: 0
        })
      }))
    }), { max: 10 })
  }),
  'page.opened': schema.object({
    toolUseId: parentToolUseId,
    url: schema.string({
      min: 1,
      max: 4000
    }),
    title: schema.nullable(schema.string({
      max: 300
    })),
    image: schema.nullable(schema.object({
      attachmentId: schema.uuid(),
      name: cwd,
      mimeType: cwd,
      size: schema.number({
        min: 0
      })
    }))
  }),
  'side.created': schema.object({
    sideId: schema.uuid(),
    atMessageId: schema.uuid(),
    title: schema.string({
      min: 1,
      max: 200
    })
  }),
  'side.state': schema.object({
    sideId: schema.uuid(),
    state: schema.oneOf(const_nv),
    previous: schema.nullable(schema.oneOf(const_nv))
  }),
  'side.message': schema.object({
    sideId: schema.uuid(),
    messageId: schema.uuid(),
    text: schema.string({
      max: 200000
    })
  }),
  'side.output': (arg, arg2) => {
    const value = schema.object({
      sideId: schema.uuid(),
      kind: schema.oneOf(const_turnStarted),
      payload: schema.json()
    })(arg, arg2);
    if (value) return value;
    const value2 = arg;
    return const_sessionCreated2[value2.kind](value2.payload, `${arg2}.payload`);
  },
  'side.closed': schema.object({
    sideId: schema.uuid(),
    reason: schema.oneOf(const_y8)
  }),
  error: schema.object({
    ...const_sv,
    scope: schema.literal('turn', 'session', 'engine')
  }),
  notification: schema.object({
    level: schema.literal('info', 'warning', 'error'),
    key: cwd,
    text: cwd,
    source: schema.literal('engine', 'host'),
    params: schema.optional(schema.record(schema.string({
      max: 200
    }))),
    memories: schema.optional(schema.array(schema.object({
      path: schema.nullable(schema.string({ max: 1000 })),
      scope: schema.literal('personal', 'team', 'organization'),
      text: schema.optional(schema.string({ max: 2000 }))
    }), { max: 20 }))
  }),
  'shell.command': schema.object({
    sessionId: schema.uuid(),
    commandId: schema.uuid(),
    command: schema.string({
      min: 1,
      max: 8000
    }),
    output: schema.string({
      max: 200000
    }),
    exitCode: schema.nullable(schema.number({
      int: true
    })),
    timedOut: schema.boolean(),
    durationMs: schema.number({
      min: 0
    }),
    cwd,
    source: schema.literal('user')
  }),
  'review.updated': reviewUpdated,
  'session.status': const_sessionStatus['session.status'],
  'turn.summary': const_sessionStatus['turn.summary'],
  'task.spawned': const_sessionStatus['task.spawned']
};
