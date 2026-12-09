const assert = require('node:assert/strict');
const { test } = require('node:test');
const { storageKey, makeGoal, makeTask, exampleSnapshot, snapshotOf, parseSnapshot, openSnapshot,
  createStore, StorageChangedError, taskStatistics, taskDeadlineProgress, makeIdeaSeed, orderedIdeaSeeds } = require('../task-store.js');

const oldSnapshot = {
  version: 1,
  locale: 'ja',
  quadrantOpen: { unclassified: true },
  goals: [{ id: 'goal-1', title: '旧目标', priority: 'P1', deadline: '2026-12-20', note: '旧笔记', steps: [
    { id: 'task-2', title: '子待办', goalId: 'goal-1', done: false, planDate: '2026-11-25' },
    { id: 'task-3', title: '只在目标里的待办', goalId: 'goal-1', done: false }
  ] }],
  standaloneTasks: [{ id: 'task-4', title: '独立待办', goalId: null, done: true, importance: 'yes' }],
  todayTaskIds: ['task-2', 'task-4']
};

test('counts recent completions by local day across the board and goals, including archived records', () => {
  const now = new Date(2026, 11, 3, 12);
  const state = openSnapshot(oldSnapshot);
  const [linked, goalOnly] = state.goals[0].steps;
  Object.assign(linked, { done: true, completedAt: +new Date(2026, 11, 3, 0, 1) });
  Object.assign(goalOnly, { done: true, completedAt: +new Date(2026, 10, 27), checklistArchived: true });
  state.goals.push({ archived: true, steps: [{ done: true, completedAt: +new Date(2026, 11, 2, 23, 59) }] });
  state.checklistTasks.push(
    { goalId: null, done: true, completedAt: +new Date(2026, 10, 26, 23, 59) },
    { goalId: null, done: true, completedAt: +new Date(2026, 11, 3, 13) }
  );

  const stats = taskStatistics(state, now);
  assert.equal(stats.completed, 3);
  assert.equal(stats.missingCompletionDates, true);
  assert.deepEqual(stats.days.map(({ date, completed }) => [date, completed]), [
    ['2026-11-27', 1], ['2026-11-28', 0], ['2026-11-29', 0], ['2026-11-30', 0],
    ['2026-12-01', 0], ['2026-12-02', 1], ['2026-12-03', 1]
  ]);
  assert.deepEqual(stats.goalProgress, [{ title: '旧目标', completed: 2, total: 2 }]);
});

test('counts active board tasks and reports goal progress even for steps off the board', () => {
  const state = openSnapshot(oldSnapshot);
  state.goals[0].steps[1].taskPriority = 'red';
  state.goals.push({ title: '新目标', steps: [] });
  state.checklistTasks.push(
    { goalId: null, done: false, taskPriority: 'red' },
    { goalId: null, done: false, taskPriority: 'red', checklistArchived: true },
    { goalId: null, done: false }
  );

  const stats = taskStatistics(state, new Date(2026, 11, 3));
  assert.equal(stats.pending, 3);
  assert.equal(stats.redPending, 1);
  assert.equal(stats.completed, 0);
  assert.deepEqual(stats.goalProgress, [
    { title: '旧目标', completed: 0, total: 2 },
    { title: '新目标', completed: 0, total: 0 }
  ]);
});

function memory(initial = oldSnapshot) {
  const data = new Map([[storageKey, JSON.stringify(initial)]]);
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  let queue = Promise.resolve();
  const locks = {
    request(key, operation) {
      assert.equal(key, storageKey);
      const result = queue.then(operation);
      queue = result.catch(() => {});
      return result;
    }
  };
  return { data, openTab: () => createStore(() => storage, locks) };
}

test('reads the original localStorage format and keeps one object for a linked task', () => {
  const snapshot = memory().openTab().read();
  assert.deepEqual(snapshot, { ...oldSnapshot, ideaSeeds: [] });
  const state = openSnapshot(snapshot);
  assert.equal(state.goals[0].steps[0], state.checklistTasks[0]);
  state.checklistTasks[0].done = true;
  assert.equal(state.goals[0].steps[0].done, true);
  assert.equal(snapshot.goals[0].steps[0].done, false);
  assert.deepEqual(parseSnapshot(JSON.stringify(snapshotOf(state))), snapshotOf(state));
});

test('opens version 2 backups with an empty idea collection', () => {
  const backup = parseSnapshot(JSON.stringify({ ...oldSnapshot, version: 2 }));
  assert.deepEqual(openSnapshot(backup).ideaSeeds, []);
  assert.equal(backup.goals[0].steps[0].title, '子待办');
});

test('saves a multiline idea and restores its creation time, stage, and importance from backup', async () => {
  const tab = memory().openTab();
  const before = tab.read();
  const state = openSnapshot(before);
  const seed = makeIdeaSeed('先记下来\n回头补细节', undefined, 500);
  assert.equal(seed.stage, 'seed');
  assert.equal(seed.color, 'white');
  state.ideaSeeds.push(seed);
  await tab.commit(before, snapshotOf(state));

  const saved = tab.read();
  assert.equal(saved.version, 3);
  const edited = openSnapshot(saved);
  Object.assign(edited.ideaSeeds[0], { stage: 'withered', color: 'purple' });
  await tab.replace(parseSnapshot(JSON.stringify(snapshotOf(edited))));
  assert.deepEqual(openSnapshot(tab.read()).ideaSeeds, [{
    id: seed.id, text: '先记下来\n回头补细节', addedAt: 500, stage: 'withered', color: 'purple'
  }]);
  await tab.replace(parseSnapshot(JSON.stringify(oldSnapshot)));
  assert.deepEqual(openSnapshot(tab.read()).ideaSeeds, []);
});

test('keeps a title and a single photo with the idea across storage and backup restore', async () => {
  const photo = 'data:image/jpeg;base64,/9j/2Q==';
  const seed = makeIdeaSeed({ title: '拍照点子', text: '找一处新角度', photo }, 'blue', 500);
  const withoutPhoto = makeIdeaSeed({ title: '文字点子', text: '只有文字' });
  const tab = memory().openTab();
  const before = tab.read();
  await tab.commit(before, snapshotOf({ ...openSnapshot(before), ideaSeeds: [seed, withoutPhoto] }));
  await tab.replace(parseSnapshot(JSON.stringify(tab.read())));
  assert.deepEqual(tab.read().ideaSeeds[0], {
    id: seed.id, title: '拍照点子', text: '找一处新角度', photo, addedAt: 500, stage: 'seed', color: 'blue'
  });
  assert.equal(tab.read().ideaSeeds[1].photo, undefined);
});

test('validates new idea fields while preserving unrestricted text from old backups', () => {
  const idea = { id: 'seed-1', title: '🌻'.repeat(20), text: '想'.repeat(100), addedAt: 1, stage: 'seed', color: 'white' };
  const legacy = { id: 'seed-2', text: '旧想法\n'.repeat(50), addedAt: 2, stage: 'seed', color: 'white' };
  const readIdeas = (...ideaSeeds) => parseSnapshot(JSON.stringify({ ...oldSnapshot, version: 3, ideaSeeds })).ideaSeeds;
  assert.deepEqual(readIdeas(idea, legacy), [idea, legacy]);
  for (const fields of [
    { title: '🌻'.repeat(21) }, { title: ' ' }, { title: '标题\n第二行' }, { text: '想'.repeat(101) },
    { photo: ['data:image/jpeg;base64,/9j/2Q=='] }, { photo: 'https://example.com/photo.jpg' },
    { photo: `data:image/jpeg;base64,${'AAAA'.repeat(50_000)}` }
  ]) {
    assert.throws(() => readIdeas({ ...idea, ...fields }), /Invalid idea seed/);
  }
});

test('orders ideas by task colors, then by newest creation time regardless of stage', () => {
  const ideas = [
    { text: 'Older red', color: 'red', addedAt: 10, stage: 'sunflower' },
    { text: 'White', color: 'white', addedAt: 90, stage: 'seed' },
    { text: 'Blue', color: 'blue', addedAt: 80, stage: 'seedling' },
    { text: 'Newer red', color: 'red', addedAt: 20, stage: 'withered' },
    { text: 'Yellow', color: 'yellow', addedAt: 70, stage: 'seed' },
    { text: 'Purple', color: 'purple', addedAt: 60, stage: 'seed' },
    { text: 'Same time red', color: 'red', addedAt: 20, stage: 'seed' }
  ];
  assert.deepEqual(orderedIdeaSeeds(ideas).map(idea => idea.text),
    ['Same time red', 'Newer red', 'Older red', 'Purple', 'Yellow', 'Blue', 'White']);
});

test('merges independent idea updates from stale tabs and keeps a deletion', async () => {
  const firstIdea = { id: 'seed-1', text: 'First', addedAt: 1, stage: 'seed', color: 'white' };
  const secondIdea = { id: 'seed-2', text: 'Second', addedAt: 2, stage: 'seed', color: 'white' };
  const { openTab } = memory({ ...oldSnapshot, version: 3, ideaSeeds: [firstIdea, secondIdea] });
  const before = openTab().read();
  const stateA = openSnapshot(before);
  const stateB = openSnapshot(before);
  stateA.ideaSeeds[0].stage = 'seedling';
  stateA.ideaSeeds.pop();
  stateB.ideaSeeds[0].color = 'blue';
  stateB.ideaSeeds[1].text = 'Stale edit';
  await Promise.all([openTab().commit(before, snapshotOf(stateA)), openTab().commit(before, snapshotOf(stateB))]);
  assert.deepEqual(openSnapshot(openTab().read()).ideaSeeds, [{ ...firstIdea, stage: 'seedling', color: 'blue' }]);
});

test('rejects invalid or duplicate ideas before importing a backup', () => {
  const idea = { id: 'seed-1', text: 'Idea', addedAt: 1, stage: 'seed', color: 'white' };
  for (const invalid of [
    [{ ...idea, text: '   ' }], [{ ...idea, addedAt: Number.MAX_SAFE_INTEGER }],
    [{ ...idea, stage: 'unknown' }], [{ ...idea, color: 'green' }], [idea, idea]
  ]) {
    assert.throws(() => parseSnapshot(JSON.stringify({ ...oldSnapshot, version: 3, ideaSeeds: invalid })), /Invalid idea/);
  }
});

test('saves, reloads, and imports goals with optional deadlines', async () => {
  const { openTab } = memory();
  const tab = openTab();
  const before = tab.read();
  const state = openSnapshot(before);
  state.goals.push(makeGoal('无期限目标', 'P2'));
  await tab.commit(before, snapshotOf(state));

  const saved = openTab().read();
  assert.deepEqual(saved.goals.map(goal => goal.deadline), ['2026-12-20', '']);
  state.goals[0].deadline = '';
  await tab.commit(saved, snapshotOf(state));

  const backup = openTab().read();
  assert.deepEqual(backup.goals.map(goal => goal.deadline), ['', '']);
  delete backup.goals[1].deadline;
  await tab.replace(parseSnapshot(JSON.stringify(backup)));
  assert.deepEqual(openTab().read().goals.map(goal => goal.deadline), ['', '']);

  backup.goals[0].deadline = 'invalid';
  assert.throws(() => parseSnapshot(JSON.stringify(backup)), /Invalid goal/);
});

test('saves independent task deadlines and accepts older backups without them', async () => {
  const { openTab } = memory();
  const tab = openTab();
  const before = tab.read();
  const state = openSnapshot(before);
  const goal = state.goals[0];
  const standalone = makeTask('有期限的待办', null, '2026-12-09');
  const step = makeTask('有期限的子待办', goal.id, '2028-02-29');
  goal.steps.push(step);
  state.checklistTasks.push(standalone, step);
  await tab.commit(before, snapshotOf(state));

  const backup = openTab().read();
  await tab.replace(parseSnapshot(JSON.stringify(backup)));
  const restored = openSnapshot(openTab().read());
  assert.equal(restored.goals[0].deadline, goal.deadline);
  assert.equal(restored.checklistTasks[0].deadline, undefined);
  assert.equal(restored.checklistTasks.at(-2).deadline, '2026-12-09');
  assert.equal(restored.checklistTasks.at(-1).deadline, '2028-02-29');
  assert.equal(restored.checklistTasks.at(-1), restored.goals[0].steps.at(-1));

  backup.standaloneTasks.at(-1).deadline = '2026-02-29';
  assert.equal(parseSnapshot(JSON.stringify(backup)).standaloneTasks.at(-1).deadline, undefined);
});

test('clearing a task deadline merges with an independent edit from another tab', async () => {
  const { openTab } = memory();
  const tabA = openTab();
  const tabB = openTab();
  const initial = tabA.read();
  const state = openSnapshot(initial);
  state.checklistTasks[0].deadline = '2026-12-09';
  await tabA.commit(initial, snapshotOf(state));

  const before = tabA.read();
  assert.equal(before.goals[0].steps[0].deadline, '2026-12-09');
  const cleared = openSnapshot(before);
  const renamed = openSnapshot(before);
  delete cleared.checklistTasks[0].deadline;
  renamed.checklistTasks[0].title = '更新标题';
  await tabA.commit(before, snapshotOf(cleared));
  await tabB.commit(before, snapshotOf(renamed));
  const task = openSnapshot(tabA.read()).checklistTasks[0];
  assert.equal(task.deadline, undefined);
  assert.equal(task.title, '更新标题');
});

test('task deadline fill grows as the date approaches and stays full when overdue', () => {
  const fills = [30, 7, 3, 1, 0, -1].map(taskDeadlineProgress);
  assert.deepEqual(fills, [14, 14, 58, 86, 100, 100]);
});

test('two stale tabs can add tasks without overwriting each other', async () => {
  const { openTab } = memory();
  const tabA = openTab();
  const tabB = openTab();
  const first = tabA.read();
  const second = tabB.read();
  const stateA = openSnapshot(first);
  const stateB = openSnapshot(second);
  stateA.checklistTasks.push(makeTask('Tab A'));
  stateB.checklistTasks.push(makeTask('Tab B'));
  await Promise.all([tabA.commit(first, snapshotOf(stateA)), tabB.commit(second, snapshotOf(stateB))]);
  const afterReload = openSnapshot(openTab().read());
  assert.deepEqual(afterReload.checklistTasks.slice(-2).map(task => task.title), ['Tab A', 'Tab B']);
  assert.notEqual(afterReload.checklistTasks.at(-2).id, afterReload.checklistTasks.at(-1).id);
});

test('merges independent edits and retains a deletion against an unrelated edit', async () => {
  const { openTab } = memory();
  const tabA = openTab();
  const tabB = openTab();
  const first = tabA.read();
  const second = tabB.read();
  const stateA = openSnapshot(first);
  const stateB = openSnapshot(second);
  stateA.goals[0].note = '笔记已更新';
  stateA.checklistTasks[0].done = true;
  stateA.checklistTasks.pop();
  stateB.goals[0].title = '新标题';
  stateB.checklistTasks[0].importance = 'yes';
  stateB.checklistTasks[1].urgency = 'yes';
  await tabA.commit(first, snapshotOf(stateA));
  await tabB.commit(second, snapshotOf(stateB));
  const after = openSnapshot(openTab().read());
  assert.equal(after.goals[0].title, '新标题');
  assert.equal(after.goals[0].note, '笔记已更新');
  assert.equal(after.checklistTasks[0], after.goals[0].steps[0]);
  assert.equal(after.checklistTasks[0].done, true);
  assert.equal(after.checklistTasks[0].importance, 'yes');
  assert.equal(after.checklistTasks.length, 1);
});

test('deleting a goal keeps subtasks another tab just added to the board', async () => {
  const { openTab } = memory();
  const tab = openTab();
  const before = tab.read();
  const linking = openSnapshot(before);
  const deleting = openSnapshot(before);
  linking.checklistTasks.push(linking.goals[0].steps[1]);
  deleting.goals.length = 0;
  deleting.checklistTasks[0].goalId = null;
  await tab.commit(before, snapshotOf(linking));
  await tab.commit(before, snapshotOf(deleting));
  const after = openSnapshot(tab.read());
  assert.equal(after.goals.length, 0);
  assert.deepEqual(after.checklistTasks.map(task => [task.id, task.goalId]),
    [['task-2', null], ['task-4', null], ['task-3', null]]);
});

test('a valid import can replace data while old tabs cannot write into the imported version', async () => {
  const { openTab } = memory();
  const importing = openTab();
  const stale = openTab();
  const before = stale.read();
  const edited = openSnapshot(before);
  edited.goals[0].title = '上次打开的页面';
  const backup = JSON.stringify(oldSnapshot, null, 2);
  const restored = await importing.replace(parseSnapshot(backup));
  assert.deepEqual(importing.read(), restored);
  await assert.rejects(stale.commit(before, snapshotOf(edited)), StorageChangedError);
  assert.deepEqual(importing.read(), restored);
  assert.throws(() => parseSnapshot('{not-json}'), SyntaxError);
  assert.throws(() => parseSnapshot(JSON.stringify({ ...oldSnapshot, todayTaskIds: ['task-999'] })), /references/);
});

test('blocked or damaged storage is kept intact, while an explicit import can restore it', async () => {
  const { openTab, data } = memory();
  const tab = openTab();
  const before = tab.read();
  data.set(storageKey, 'broken');
  await assert.rejects(tab.commit(before, before), SyntaxError);
  assert.equal(data.get(storageKey), 'broken');
  await tab.replace(before);
  assert.equal(tab.read().goals[0].id, 'goal-1');
});

test('two first-load saves keep one initial dataset and the first edited task', async () => {
  const { openTab, data } = memory();
  data.delete(storageKey);
  const first = exampleSnapshot(new Date(2026, 10, 25));
  const second = exampleSnapshot(new Date(2026, 10, 26));
  const editing = openSnapshot(first);
  editing.checklistTasks.push(makeTask('Saved first'));
  await openTab().commit(first, snapshotOf(editing), true);
  await openTab().commit(second, second, true);
  const saved = openTab().read();
  assert.equal(saved.goals[0].deadline, first.goals[0].deadline);
  assert.equal(saved.standaloneTasks.at(-1).title, 'Saved first');
});

test('orders five colors and uses the original addition time after a priority change', () => {
  const { orderedChecklist, taskColor } = require('../task-store.js');
  const old = { title: 'Legacy', importance: 'yes' };
  const tasks = [old,
    { title: 'Older red', taskPriority: 'red', addedAt: 10 },
    { title: 'Newer red', taskPriority: 'red', addedAt: 50 },
    { title: 'Purple', taskPriority: 'purple', addedAt: 20 },
    { title: 'Yellow', taskPriority: 'yellow', addedAt: 25 },
    { title: 'Blue', taskPriority: 'blue', addedAt: 30 },
    { title: 'New white', addedAt: 40 },
    { title: 'Same millisecond', addedAt: 40 }];
  assert.equal(taskColor(old), 'white');
  assert.deepEqual(orderedChecklist(tasks).map(task => task.title),
    ['Newer red', 'Older red', 'Purple', 'Yellow', 'Blue', 'Same millisecond', 'New white', 'Legacy']);
  tasks[4].taskPriority = 'red';
  assert.deepEqual(orderedChecklist(tasks).slice(0, 3).map(task => task.title),
    ['Newer red', 'Yellow', 'Older red']);
});

test('orders pending tasks by color, then earliest deadline, then newest addition', () => {
  const { orderedChecklist } = require('../task-store.js');
  const tasks = [
    { title: 'Older red due soon', taskPriority: 'red', deadline: '2026-12-10', addedAt: 10 },
    { title: 'Red due later', taskPriority: 'red', deadline: '2026-12-30', addedAt: 80 },
    { title: 'Purple overdue', taskPriority: 'purple', deadline: '2026-12-01', addedAt: 50 },
    { title: 'Newest red without deadline', taskPriority: 'red', addedAt: 90 },
    { title: 'Newer red due soon', taskPriority: 'red', deadline: '2026-12-10', addedAt: 40 },
    { title: 'Red overdue', taskPriority: 'red', deadline: '2026-12-08', addedAt: 20 },
    { title: 'Red overdue longer', taskPriority: 'red', deadline: '2026-12-07', addedAt: 30 }
  ];
  assert.deepEqual(orderedChecklist(tasks, { byDeadline: true }).map(task => task.title), [
    'Red overdue longer', 'Red overdue', 'Newer red due soon', 'Older red due soon', 'Red due later',
    'Newest red without deadline', 'Purple overdue'
  ]);
  assert.equal(orderedChecklist(tasks)[0].title, 'Newest red without deadline');
});

test('archives at the 24-hour boundary and starts a fresh window after re-completion', () => {
  const { isTaskArchived, setTaskDone } = require('../task-store.js');
  const hour = 60 * 60 * 1000;
  const task = { done: false, taskPriority: 'purple', addedAt: 10 };
  setTaskDone(task, true, hour);
  assert.equal(isTaskArchived(task, 25 * hour - 1), false);
  assert.equal(isTaskArchived(task, 25 * hour), true);
  setTaskDone(task, false, 2 * hour);
  assert.equal(isTaskArchived(task, 26 * hour), false);
  setTaskDone(task, true, 3 * hour);
  assert.equal(isTaskArchived(task, 25 * hour), false);
  assert.equal(isTaskArchived(task, 27 * hour), true);
});

test('legacy completion is archived and recovery returns it to pending without changing its priority or addition time', async () => {
  const { isTaskArchived, restoreTask, setTaskDone } = require('../task-store.js');
  const { openTab } = memory();
  const tab = openTab();
  const before = tab.read();
  const state = openSnapshot(before);
  const [linked, legacyDone] = state.checklistTasks;
  assert.equal(isTaskArchived(legacyDone, 20), true);
  restoreTask(legacyDone);
  assert.equal(legacyDone.done, false);
  assert.equal(isTaskArchived(legacyDone, 20), false);
  Object.assign(linked, { taskPriority: 'blue', addedAt: 5 });
  setTaskDone(linked, true, 10);
  await tab.commit(before, snapshotOf(state));
  const after = openSnapshot(openTab().read());
  const saved = after.checklistTasks[0];
  assert.equal(saved, after.goals[0].steps[0]);
  assert.equal(saved.completedAt, 10);
  restoreTask(saved);
  assert.equal(saved.completedAt, undefined);
  assert.equal(saved.done, false);
  assert.equal(saved.taskPriority, 'blue');
  assert.equal(saved.addedAt, 5);
});
