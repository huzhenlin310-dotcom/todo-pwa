(function (root) {
  'use strict';

  const storageKey = 'long-term-goals-and-today:state';
  const priorities = ['P0', 'P1', 'P2'];
  const taskColors = ['red', 'purple', 'yellow', 'blue', 'white'];
  const ideaStages = ['seed', 'seedling', 'sunflower', 'withered'];
  const ideaTitleLimit = 20;
  const ideaTextLimit = 100;
  const ideaPhotoLimit = 180_000;
  const ideaCharacters = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
  const archiveDelay = 24 * 60 * 60 * 1000;
  const snapshotVersion = 3;
  const tagFields = ['importance', 'urgency'];
  const quadrantKeys = ['yes-yes', 'yes-no', 'no-yes', 'no-no', 'unclassified'];
  const locales = ['zh-CN', 'ja', 'en'];

  function localDate(date, offset = 0) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + offset);
    return [copy.getFullYear(), copy.getMonth() + 1, copy.getDate()]
      .map(part => String(part).padStart(2, '0')).join('-');
  }

  function newId(prefix) {
    // Leave the low IDs for examples and retain the numeric suffix used by older builds.
    const [high, low] = root.crypto.getRandomValues(new Uint32Array(2));
    return `${prefix}-${((high & 0x7ffff) + 0x80000) * 2 ** 32 + low}`;
  }

  function validTaskDeadline(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function makeTask(title, goalId = null, deadline = '') {
    const task = { id: newId('task'), title, goalId, done: false };
    if (validTaskDeadline(deadline)) task.deadline = deadline;
    return task;
  }

  function taskDeadlineProgress(days) {
    return Math.max(14, 100 - Math.max(0, days) * 14);
  }

  function taskColor(task) {
    return task.taskPriority ?? 'white';
  }

  function orderedByColor(entries, colorOf, compareWithinColor) {
    // The saved order breaks timestamp ties and preserves the addition order of legacy entries.
    return [...entries].reverse().sort((first, second) =>
      taskColors.indexOf(colorOf(first)) - taskColors.indexOf(colorOf(second)) ||
      compareWithinColor?.(first, second) ||
      (second.addedAt ?? 0) - (first.addedAt ?? 0));
  }

  function compareTaskDeadlines(first, second) {
    if (!first.deadline) return second.deadline ? 1 : 0;
    if (!second.deadline) return -1;
    return first.deadline.localeCompare(second.deadline);
  }

  function orderedChecklist(tasks, { byDeadline = false } = {}) {
    return orderedByColor(tasks, taskColor, byDeadline ? compareTaskDeadlines : undefined);
  }

  function ideaTextFits(text, limit) {
    let count = 0;
    for (const character of ideaCharacters?.segment(text) ?? text) {
      if (++count > limit) return false;
    }
    return true;
  }

  function isIdeaPhoto(photo) {
    const prefix = 'data:image/jpeg;base64,';
    return typeof photo === 'string' && photo.length <= ideaPhotoLimit && photo.startsWith(prefix) &&
      (photo.length - prefix.length) % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(photo.slice(prefix.length));
  }

  function makeIdeaSeed(details, color = 'white', addedAt = Date.now()) {
    const { text, title, photo } = typeof details === 'string' ? { text: details } : details;
    const idea = { id: newId('seed'), text, addedAt, stage: 'seed', color };
    if (title !== undefined) idea.title = title;
    if (photo !== undefined) idea.photo = photo;
    return idea;
  }

  function orderedIdeaSeeds(ideas) {
    return orderedByColor(ideas, idea => idea.color);
  }

  function taskArchiveAt(task) {
    if (task.checklistArchived) return -Infinity;
    if (!task.done) return Infinity;
    return task.completedAt === undefined ? -Infinity : task.completedAt + archiveDelay;
  }

  function isTaskArchived(task, now = Date.now()) {
    return taskArchiveAt(task) <= now;
  }

  function setTaskDone(task, done, now = Date.now()) {
    task.done = done;
    if (done) task.completedAt = now;
    else delete task.completedAt;
  }

  function restoreTask(task) {
    delete task.checklistArchived;
    setTaskDone(task, false);
  }

  function taskStatistics({ goals, checklistTasks }, now = new Date()) {
    const days = Array.from({ length: 7 }, (_, index) => ({ date: localDate(now, index - 6), completed: 0 }));
    const byDate = new Map(days.map(day => [day.date, day]));
    let completed = 0;
    let pending = 0;
    let redPending = 0;
    let missingCompletionDates = false;

    function countCompletion(task) {
      if (!task.done) return;
      if (task.completedAt === undefined) {
        missingCompletionDates = true;
        return;
      }
      if (task.completedAt > now.getTime()) return;
      const day = byDate.get(localDate(new Date(task.completedAt)));
      if (day) {
        day.completed++;
        completed++;
      }
    }

    for (const task of checklistTasks) {
      if (!task.done && !task.checklistArchived) {
        pending++;
        if (taskColor(task) === 'red') redPending++;
      }
      // Linked tasks are counted with their goal, even if also on the board.
      if (task.goalId === null) countCompletion(task);
    }

    const goalProgress = [];
    for (const goal of goals) {
      let completedSteps = 0;
      for (const task of goal.steps) {
        countCompletion(task);
        if (task.done) completedSteps++;
      }
      if (!goal.archived) goalProgress.push({ title: goal.title, completed: completedSteps, total: goal.steps.length });
    }

    return { days, completed, pending, redPending, missingCompletionDates, goalProgress };
  }

  function makeGoal(title, priority, deadline = '') {
    return { id: newId('goal'), title, priority, deadline, note: '', steps: [] };
  }

  function exampleSnapshot(now = new Date()) {
    let sequence = 0;
    function task(title, goalId = null) {
      return { id: `task-${++sequence}`, title, goalId, done: false };
    }
    function goal(title, priority, offset, note, steps) {
      const id = `goal-${++sequence}`;
      return { id, title, priority, deadline: localDate(now, offset), note, steps: steps.map(title => task(title, id)) };
    }
    const goals = [
      goal('完成研究论文撰写', 'P0', 18, '先定研究问题和文章结构，再补齐每一节的论据。', ['列出论文的三级提纲', '整理实验结果与图表']),
      goal('完成 AI 程序开发', 'P1', 32, '先跑通输入、处理、输出的最小流程。', ['写出最小功能清单']),
      goal('完成 AI 本地部署', 'P2', 45, '记录本机环境、启动步骤和验证结果。', ['检查本机显卡与可用内存'])
    ];
    return snapshotOf({ goals, checklistTasks: [task('缴网费'), task('买菜')], locale: 'zh-CN', quadrantOpen: {} });
  }

  function snapshotOf({ goals, checklistTasks, locale, quadrantOpen, epoch, ideaSeeds = [] }) {
    return JSON.parse(JSON.stringify({
      version: snapshotVersion, epoch, locale, quadrantOpen, goals,
      standaloneTasks: checklistTasks.filter(task => task.goalId === null),
      // Keep the original name, which represents membership in the task board.
      todayTaskIds: checklistTasks.map(task => task.id),
      ideaSeeds
    }));
  }

  function parseSnapshot(raw) {
    const saved = JSON.parse(raw);
    if (![1, 2, snapshotVersion].includes(saved?.version) || !Array.isArray(saved.goals) ||
        !Array.isArray(saved.standaloneTasks) || !Array.isArray(saved.todayTaskIds) ||
        (saved.version === snapshotVersion && !Array.isArray(saved.ideaSeeds))) {
      throw new Error('Unrecognized task data');
    }

    const ids = new Set();
    const tasks = new Map();
    function registerId(id, type) {
      if (typeof id !== 'string' || !id.startsWith(`${type}-`) || ids.has(id)) return false;
      const suffix = id.slice(type.length + 1);
      const number = Number(suffix);
      if (!Number.isSafeInteger(number) || number < 1 || String(number) !== suffix) return false;
      ids.add(id);
      return true;
    }

    function readTask(task, goalId) {
      if (!task || task.goalId !== goalId || typeof task.title !== 'string' ||
          typeof task.done !== 'boolean' || !registerId(task.id, 'task')) throw new Error('Invalid task');
      const clean = { id: task.id, title: task.title, goalId, done: task.done };
      for (const field of tagFields) {
        if (task[field] === 'yes' || task[field] === 'no') clean[field] = task[field];
      }
      if (task.checklistArchived === true) clean.checklistArchived = true;
      if (taskColors.includes(task.taskPriority)) clean.taskPriority = task.taskPriority;
      if (validTaskDeadline(task.deadline)) clean.deadline = task.deadline;
      if (Number.isSafeInteger(task.addedAt) && task.addedAt >= 0) clean.addedAt = task.addedAt;
      if (task.done && Number.isSafeInteger(task.completedAt) && task.completedAt >= 0) {
        clean.completedAt = task.completedAt;
      }
      if (typeof task.planDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.planDate) &&
          Number.isFinite(Date.parse(task.planDate))) clean.planDate = task.planDate;
      tasks.set(clean.id, clean);
      return clean;
    }

    const goals = saved.goals.map(goal => {
      const deadline = goal?.deadline ?? '';
      if (!goal || typeof goal.title !== 'string' || typeof goal.note !== 'string' ||
          !priorities.includes(goal.priority) || typeof deadline !== 'string' ||
          (deadline !== '' && !/^\d{4,}-\d{2}-\d{2}$/.test(deadline)) || !registerId(goal.id, 'goal') ||
          !Array.isArray(goal.steps)) throw new Error('Invalid goal');
      const { id, title, priority, note } = goal;
      const clean = { id, title, priority, deadline, note, steps: goal.steps.map(task => readTask(task, id)) };
      if (goal.archived === true) clean.archived = true;
      return clean;
    });
    const standaloneTasks = saved.standaloneTasks.map(task => readTask(task, null));
    const boardIds = new Set(saved.todayTaskIds);
    if ([...boardIds].some(id => !tasks.has(id)) || standaloneTasks.some(task => !boardIds.has(task.id))) {
      throw new Error('Invalid task references');
    }
    for (const task of tasks.values()) {
      if (!boardIds.has(task.id)) delete task.checklistArchived;
      if (!boardIds.has(task.id) || task.checklistArchived) delete task.planDate;
    }
    const snapshot = { version: saved.version };
    if (typeof saved.epoch === 'string' && /^import-\d{1,16}$/.test(saved.epoch)) snapshot.epoch = saved.epoch;
    snapshot.locale = locales.includes(saved.locale) ? saved.locale : 'zh-CN';
    snapshot.quadrantOpen = Object.fromEntries(quadrantKeys
      .filter(key => typeof saved.quadrantOpen?.[key] === 'boolean').map(key => [key, saved.quadrantOpen[key]]));
    const ideaSeeds = (saved.version === snapshotVersion ? saved.ideaSeeds : []).map(idea => {
      if (!idea || typeof idea.text !== 'string' || !idea.text.trim() ||
          !ideaStages.includes(idea.stage) || !taskColors.includes(idea.color) ||
          !Number.isSafeInteger(idea.addedAt) || idea.addedAt < 0 ||
          !Number.isFinite(new Date(idea.addedAt).getTime()) || !registerId(idea.id, 'seed')) {
        throw new Error('Invalid idea seed');
      }
      const { id, text, addedAt, stage, color, title, photo } = idea;
      const clean = { id, text, addedAt, stage, color };
      // Older v3 backups contain only text and may exceed the current input limit.
      if (title !== undefined) {
        if (typeof title !== 'string' || !title.trim() || /[\r\n]/.test(title) ||
            !ideaTextFits(title, ideaTitleLimit) || !ideaTextFits(text, ideaTextLimit)) {
          throw new Error('Invalid idea seed');
        }
        clean.title = title;
      }
      if (photo !== undefined) {
        if (title === undefined || !isIdeaPhoto(photo)) throw new Error('Invalid idea seed');
        clean.photo = photo;
      }
      return clean;
    });
    return Object.assign(snapshot, { goals, standaloneTasks, todayTaskIds: [...boardIds], ideaSeeds });
  }

  function openSnapshot(snapshot) {
    const { epoch, locale, quadrantOpen, goals, standaloneTasks, todayTaskIds, ideaSeeds = [] } =
      JSON.parse(JSON.stringify(snapshot));
    const tasks = new Map([...standaloneTasks, ...goals.flatMap(goal => goal.steps)].map(task => [task.id, task]));
    return { epoch, locale, quadrantOpen, goals, checklistTasks: todayTaskIds.map(id => tasks.get(id)), ideaSeeds };
  }

  function mergeFields(before, after, latest) {
    const patched = { ...latest };
    for (const [field, value] of Object.entries(after)) {
      if (value !== before[field]) patched[field] = value;
    }
    for (const field of Object.keys(before)) {
      if (!Object.hasOwn(after, field)) delete patched[field];
    }
    return patched;
  }

  function mergeEntries(before, after, latest) {
    const merged = new Map(latest);
    for (const id of before.keys()) {
      if (!after.has(id)) merged.delete(id);
    }
    for (const [id, entry] of after) {
      if (!before.has(id)) {
        if (latest.has(id)) throw new Error('Duplicate record ID');
        merged.set(id, { ...entry });
      } else if (latest.has(id)) {
        merged.set(id, mergeFields(before.get(id), entry, latest.get(id)));
      }
    }
    return merged;
  }

  function mergeBoard(before, after, latest) {
    const known = new Set(before);
    const remaining = new Set(after);
    const order = latest.filter(id => !known.has(id) || remaining.has(id));
    for (let index = after.length - 1; index >= 0; index--) {
      const id = after[index];
      if (known.has(id) || order.includes(id)) continue;
      const next = order.indexOf(after[index + 1]);
      order.splice(next === -1 ? order.length : next, 0, id);
    }
    return order;
  }

  function mergeSnapshots(before, after, latest) {
    const goalFields = snapshot => new Map(snapshot.goals.map(({ steps, ...goal }) => [goal.id, goal]));
    const taskFields = snapshot => new Map([...snapshot.standaloneTasks, ...snapshot.goals.flatMap(goal => goal.steps)]
      .map(task => [task.id, task]));
    const ideaFields = snapshot => new Map(snapshot.ideaSeeds.map(idea => [idea.id, idea]));
    const latestTasks = taskFields(latest);
    const goals = mergeEntries(goalFields(before), goalFields(after), goalFields(latest));
    const tasks = mergeEntries(taskFields(before), taskFields(after), latestTasks);
    const ideaSeeds = mergeEntries(ideaFields(before), ideaFields(after), ideaFields(latest));
    const board = mergeBoard(before.todayTaskIds, after.todayTaskIds, latest.todayTaskIds);
    const previouslyLinked = new Set(before.todayTaskIds);

    for (const id of board) {
      // A task linked by another tab while its goal was being deleted stays on the board.
      const task = latestTasks.get(id);
      if (!tasks.has(id) && task?.goalId && !goals.has(task.goalId) && !previouslyLinked.has(id)) {
        tasks.set(id, { ...task, goalId: null });
      }
    }
    for (const goal of goals.values()) goal.steps = [];
    const boardIds = new Set(board);
    for (const [id, task] of tasks) {
      const goal = goals.get(task.goalId);
      if (goal) goal.steps.push(task);
      else if (boardIds.has(id)) task.goalId = null;
      else tasks.delete(id);
    }
    const checklistTasks = board.filter(id => tasks.has(id)).map(id => tasks.get(id));
    // Revalidate coupled fields such as planned dates on archived tasks.
    const result = snapshotOf({
      goals: [...goals.values()], checklistTasks, epoch: latest.epoch, ideaSeeds: [...ideaSeeds.values()],
      locale: before.locale === after.locale ? latest.locale : after.locale,
      quadrantOpen: mergeFields(before.quadrantOpen, after.quadrantOpen, latest.quadrantOpen)
    });
    return parseSnapshot(JSON.stringify(result));
  }

  class StorageChangedError extends Error {}

  function createStore(getStorage, locks) {
    const run = operation => locks ? locks.request(storageKey, operation) : operation();
    function read() {
      const raw = getStorage().getItem(storageKey);
      return raw === null ? null : parseSnapshot(raw);
    }
    function write(snapshot) {
      getStorage().setItem(storageKey, JSON.stringify(snapshot));
      return snapshot;
    }
    return {
      read,
      async commit(before, after, initializing = false) {
        return run(() => {
          const latest = read();
          if ((!latest && !initializing) || (latest && latest.epoch !== before.epoch)) throw new StorageChangedError();
          return write(latest ? mergeSnapshots(before, after, latest) : after);
        });
      },
      async replace(snapshot) {
        return run(() => write({ ...snapshot, version: snapshotVersion, epoch: newId('import') }));
      }
    };
  }

  const api = { storageKey, priorities, taskColors, ideaStages, localDate, makeTask, makeGoal, exampleSnapshot,
    taskColor, orderedChecklist, taskArchiveAt, isTaskArchived, setTaskDone, restoreTask, taskStatistics, taskDeadlineProgress,
    makeIdeaSeed, orderedIdeaSeeds, ideaTitleLimit, ideaTextLimit, ideaTextFits, isIdeaPhoto,
    snapshotOf, parseSnapshot, openSnapshot, createStore, StorageChangedError };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.todoTaskStore = api;
})(globalThis);
