import config from '@commitlint/config-conventional';

// 允许的提交类型，与 AGENTS.md「提交规范」一节保持一致
const allowedTypes = ['feat', 'fix', 'perf', 'refactor', 'docs', 'style', 'chore', 'build', 'ci', 'test', 'revert'];

export default {
  ...config,
  rules: {
    ...config.rules,
    'type-enum': [2, 'always', allowedTypes],
  },
};
