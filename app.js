(() => {
  const { storageKey, priorities, taskColors, ideaStages, localDate, makeTask, makeGoal, exampleSnapshot,
    taskColor, orderedChecklist, taskArchiveAt, isTaskArchived, setTaskDone, restoreTask, taskStatistics, taskDeadlineProgress,
    makeIdeaSeed, orderedIdeaSeeds, ideaTitleLimit, ideaTextLimit, ideaTextFits, isIdeaPhoto,
    snapshotOf, parseSnapshot, openSnapshot, createStore, StorageChangedError } = globalThis.todoTaskStore;
  const webPage = /^https?:$/.test(location.protocol);
  const store = createStore(() => localStorage, webPage ? navigator.locks : undefined);
  const goalsRoot = document.querySelector('#active-goals');
  const checklistRoot = document.querySelector('#checklist-tasks');
  const completedSection = document.querySelector('#completed-section');
  const completedRoot = document.querySelector('#completed-tasks');
  const completedToggle = document.querySelector('#completed-toggle');
  const completedCount = document.querySelector('#completed-count');
  const undoNotice = document.querySelector('#undo-notice');
  const undoMessage = document.querySelector('#undo-message');
  const addGoalForm = document.querySelector('#add-goal');
  const addGoalToggle = document.querySelector('#toggle-add-goal');
  const addTaskForm = document.querySelector('#add-task');
  const addTaskTrigger = document.querySelector('#open-add-task');
  const taskComposer = document.querySelector('#task-composer');
  const deadlinePicker = document.querySelector('#task-deadline-picker');
  const languagePicker = document.querySelector('#language');
  const pageHeadings = Object.fromEntries([...document.querySelectorAll('.top-bar .page-heading')]
    .map(heading => [heading.dataset.page, heading]));
  const status = document.querySelector('#status');
  const storageNotice = document.querySelector('#storage-notice');
  const retryStorage = document.querySelector('#retry-storage');
  const welcomeView = document.querySelector('#welcome-view');
  const homeView = document.querySelector('#home-view');
  const goalsView = document.querySelector('#goals-view');
  const archiveView = document.querySelector('#archive-view');
  const otherView = document.querySelector('#other-view');
  const ideaSeedsView = document.querySelector('#idea-seeds-view');
  const settingsView = document.querySelector('#settings-view');
  const statisticsView = document.querySelector('#statistics-view');
  const release = JSON.parse(document.querySelector('#app-release').textContent);
  const archiveGoalsRoot = document.querySelector('#archived-goals');
  const archiveTasksRoot = document.querySelector('#archived-tasks');
  const editTaskDialog = document.querySelector('#edit-task-dialog');
  const editTaskForm = editTaskDialog.querySelector('form');
  const editTaskInput = editTaskForm.elements.title;
  const editTaskDeadline = editTaskForm.elements.deadline;
  const clearTaskDeadline = editTaskForm.querySelector('[data-clear-deadline]');
  const ideaList = document.querySelector('#idea-list');
  const addIdeaForm = document.querySelector('#add-idea');
  const editIdeaDialog = document.querySelector('#edit-idea-dialog');
  const editIdeaForm = editIdeaDialog.querySelector('form');
  const deleteDialog = document.querySelector('#delete-dialog');
  const deleteDescription = document.querySelector('#delete-description');
  const importDialog = document.querySelector('#import-dialog');
  const backupNotice = document.querySelector('#backup-notice');
  const backupFile = document.querySelector('#backup-file');
  const importButton = document.querySelector('#import-backup');
  const messages = {
    'zh-CN': {
      language: '语言',
      welcomeHeading: '先记下一件', welcomeTagline: '再大的事，也从一小格开始。',
      welcomeStart: '开始记待办', viewWelcome: '欢迎页',
      goalsHeading: '长期目标', goalsLink: '长期目标', checklistHeading: '日常待办',
      emptyGoals: '还没有长期目标。', emptyPending: '还没有待办。', pendingTasks: '未完成待办',
      completedTasks: '已完成', autoArchiveHint: '完成满 24 小时后自动归档。',
      taskImportance: '重要度', taskImportanceFor: '「{value}」的重要度',
      red: '红', purple: '紫', yellow: '黄', blue: '蓝', white: '白', undo: '撤销',
      moreTaskActions: '「{value}」的更多操作',
      editTask: '修改', editTaskHeading: '修改待办', taskTitle: '待办内容', saveTask: '保存',
      taskEdited: '已修改「{value}」',
      add: '添加', taskPrompt: '要做什么？',
      addTask: '添加待办', confirmTask: '确定', importanceHigh: '高', importanceLow: '低',
      importanceLevel: '第 {value} 级，共 5 级', dateToday: '今天 · {value}',
      goalTitle: '目标名称', deadline: '截止日期（选填）', clearDeadline: '清除日期', priority: '优先级', priorityValue: '优先级 {value}',
      addGoal: '添加目标', saveGoal: '保存目标', editGoal: '编辑目标信息',
      goalNote: '目标笔记', notePrompt: '记录具体情况、思路或做法',
      subtasks: '子待办', stepPrompt: '下一步怎么做？', addStep: '添加子待办',
      addToTasks: '加入待办', removeFromTasks: '移出待办', removeFromArchivedTasks: '移出归档待办', source: '来自 {value}',
      dueToday: '今天截止', daysLeft: '剩 {value} 天', dayLeft: '剩 {value} 天',
      daysOverdue: '已超过 {value} 天', dayOverdue: '已超过 {value} 天',
      requireTitle: '请输入名称', taskAdded: '已添加「{value}」', stepAdded: '已添加子待办「{value}」',
      linkedTaskAdded: '已将「{value}」加入日常待办', linkedTaskRemoved: '已将「{value}」移出日常待办',
      navigation: '页面导航', home: '首页', archiveHeading: '已归档', archive: '归档', restore: '取消归档',
      otherHeading: '其他', ideaSeedsHeading: '想法种子', backToOther: '返回其他',
      ideaTitle: '想法标题（最多 20 字）', ideaText: '想法内容（最多 100 字）', ideaPhoto: '照片（可选，限 1 张）',
      ideaPhotoAlt: '想法照片', removeIdeaPhoto: '移除照片', ideaPhotoLoading: '正在处理照片…',
      ideaPhotoError: '无法读取这张照片，请选择其他图片。', saveIdea: '保存种子', emptyIdeas: '还没有想法种子。',
      requireIdeaTitle: '请输入想法标题', ideaTitleTooLong: '标题最多 20 字', ideaTextTooLong: '内容最多 100 字',
      ideaStage: '成长状态', seed: '种子', seedling: '幼苗', sunflower: '成年向日葵', withered: '枯萎',
      requireIdea: '请输入想法内容', ideaAdded: '已添加想法种子', editIdeaHeading: '编辑想法', ideaEdited: '已保存想法',
      removeIdea: '删除', deleteIdeaPrompt: '将永久删除想法「{value}」。', ideaDeleted: '已删除想法',
      settingsHeading: '设置', historyHeading: '版本更新历史', currentVersion: '当前版本 {value}',
      viewStatistics: '查看统计', statisticsHeading: '待办统计', backToSettings: '返回设置',
      recentlyCompleted: '近 7 天完成', boardPending: '日常待办未完成', redPending: '其中红色待办',
      completionTrend: '每日完成量', goalProgress: '长期目标进度',
      goalProgressCount: '已完成 {value} 项', noGoalSteps: '还没有子待办',
      missingCompletionDates: '部分旧待办缺少完成日期，未计入每日完成量。',
      releaseHistoryUnavailable: '版本历史随发布版本提供。',
      updatesHeading: '检查更新', checkUpdates: '检查更新', updateSchedule: '应用打开时，每 24 小时自动检查一次。',
      checkingUpdates: '正在检查更新…', upToDate: '已是最新版本（{value}）。',
      updateAvailable: '发现新版本 {value}', updateLater: '稍后', updateNow: '立即更新',
      updateDescription: '更新会重新加载应用，已保存的目标、待办、想法种子和设置会保留。',
      updateCheckFailed: '暂时无法检查更新，请稍后重试。', updatesUnavailable: '请打开线上或本地预览版本以检查更新。',
      updating: '正在准备新版…', updateFailed: '更新未完成。请稍后重试，或返回设置重新检查更新。',
      updateDraft: '请先保存或清空正在编辑的内容，再更新。', updateSaveFailed: '本地改动尚未保存。请先处理保存问题，再更新。',
      archiveItem: '归档「{value}」', restoreItem: '取消归档「{value}」', deleteItem: '永久删除「{value}」',
      emptyArchiveGoals: '暂无已归档的长期目标。',
      emptyArchiveTasks: '暂无已归档的日常待办。', archived: '已归档「{value}」', restored: '已取消归档「{value}」',
      deleteHeading: '永久删除？', delete: '永久删除', cancel: '取消', deleted: '已永久删除「{value}」',
      deleteGoalPrompt: '将永久删除「{value}」、目标笔记和目标内独有的子待办。已加入日常待办的子待办会作为独立待办保留。',
      deleteTaskPrompt: '将永久删除「{value}」。',
      deleteLinkedTaskPrompt: '将永久删除「{value}」在日常待办中的条目。原目标里的子待办会保留。',
      storageReadError: '无法读取本地记录，当前显示示例。',
      storageWriteError: '本地保存失败。当前改动仅保留在此页面。', retryStorage: '重试保存', storageSaved: '已保存',
      storageConflict: '本地数据已在另一标签页替换或清除。可以先导出此页的备份，再刷新。',
      dataSettings: '数据备份', localData: '数据保存在此浏览器。换设备或清除站点数据前，请先导出备份。',
      exportBackup: '导出备份', importBackup: '导入备份', importHeading: '导入备份？',
      importDescription: '导入会替换当前浏览器里的目标、待办、想法种子和应用设置。', replaceData: '替换数据',
      badBackup: '无法读取此备份。请选择本应用导出的 JSON 文件。',
      importFailed: '无法保存导入的数据。', importComplete: '已导入备份。',
      installMessage: '把待办装到设备上，像 App 一样打开。',
      installNow: '一键安装', installHelp: '安装方法', installDismiss: '关闭安装提示', installEntry: '安装应用',
      installGuideIOS: '在 Safari 打开此页，轻点「共享」→「添加到主屏幕」。如果有「作为网页 App 打开」，请开启，再轻点「添加」。',
      installGuideMac: '在 Safari 中点「共享」→「添加到程序坞」，再点「添加」。',
      installGuideAndroid: '在 Chrome 打开此页，点右上角菜单，选择安装应用或添加到主屏幕。',
      installGuideDesktop: '在地址栏或浏览器菜单中查找安装选项。如果没有，可以用 Chrome 或 Edge 打开此页。'
    },
    ja: {
      language: '言語',
      welcomeHeading: 'まず、ひとつ書こう', welcomeTagline: '大きなことも、小さなひとマスから。',
      welcomeStart: 'やることリストを開く', viewWelcome: 'ウェルカム画面',
      goalsHeading: '長期目標', goalsLink: '長期目標', checklistHeading: 'やること',
      emptyGoals: '長期目標はまだありません。', emptyPending: 'タスクはまだありません。', pendingTasks: '未完了のタスク',
      completedTasks: '完了済み', autoArchiveHint: '完了から24時間後に自動でアーカイブします。',
      taskImportance: '重要度', taskImportanceFor: '「{value}」の重要度',
      red: '赤', purple: '紫', yellow: '黄', blue: '青', white: '白', undo: '元に戻す',
      moreTaskActions: '「{value}」のその他の操作',
      editTask: '編集', editTaskHeading: 'タスクを編集', taskTitle: 'タスク名', saveTask: '保存',
      taskEdited: '「{value}」を更新しました',
      add: '追加', taskPrompt: '何をしますか？',
      addTask: 'タスクを追加', confirmTask: '確定', importanceHigh: '高', importanceLow: '低',
      importanceLevel: '重要度 {value}（5 段階）', dateToday: '今日 · {value}',
      goalTitle: '目標名', deadline: '期限（任意）', clearDeadline: '期限をクリア', priority: '優先度', priorityValue: '優先度 {value}',
      addGoal: '目標を追加', saveGoal: '目標を保存', editGoal: '目標を編集',
      goalNote: '目標メモ', notePrompt: '状況や考え、進め方をメモする',
      subtasks: 'サブタスク', stepPrompt: '次に何をしますか？', addStep: 'サブタスクを追加',
      addToTasks: 'リストに追加', removeFromTasks: 'リストから外す', removeFromArchivedTasks: 'アーカイブから外す', source: '目標：{value}',
      dueToday: '今日が期限', daysLeft: '残り{value}日', dayLeft: '残り{value}日',
      daysOverdue: '期限を{value}日超過', dayOverdue: '期限を{value}日超過',
      requireTitle: '名前を入力してください', taskAdded: '「{value}」を追加しました',
      stepAdded: 'サブタスク「{value}」を追加しました', linkedTaskAdded: '「{value}」をやることリストに追加しました',
      linkedTaskRemoved: '「{value}」をやることリストから外しました',
      navigation: 'ページナビゲーション', home: 'ホーム', archiveHeading: 'アーカイブ', archive: 'アーカイブ', restore: '元に戻す',
      otherHeading: 'その他', ideaSeedsHeading: 'アイデアの種', backToOther: 'その他に戻る',
      ideaTitle: 'タイトル（20文字まで）', ideaText: '内容（100文字まで）', ideaPhoto: '写真（任意、1枚まで）',
      ideaPhotoAlt: 'アイデアの写真', removeIdeaPhoto: '写真を削除', ideaPhotoLoading: '写真を処理しています…',
      ideaPhotoError: '写真を読み込めませんでした。別の画像を選んでください。',
      saveIdea: '種を保存', emptyIdeas: 'アイデアの種はまだありません。',
      requireIdeaTitle: 'タイトルを入力してください', ideaTitleTooLong: 'タイトルは20文字以内で入力してください',
      ideaTextTooLong: '内容は100文字以内で入力してください',
      ideaStage: '成長段階', seed: '種', seedling: '苗', sunflower: '成長したひまわり', withered: '枯れた',
      requireIdea: 'アイデアを入力してください', ideaAdded: 'アイデアの種を追加しました', editIdeaHeading: 'アイデアを編集',
      ideaEdited: 'アイデアを保存しました', removeIdea: '削除', deleteIdeaPrompt: 'アイデア「{value}」を完全に削除します。',
      ideaDeleted: 'アイデアを削除しました',
      settingsHeading: '設定', historyHeading: '更新履歴', currentVersion: '現在のバージョン {value}',
      viewStatistics: '統計を見る', statisticsHeading: 'タスク統計', backToSettings: '設定に戻る',
      recentlyCompleted: '過去7日間の完了', boardPending: 'リストの未完了', redPending: 'うち赤のタスク',
      completionTrend: '日別の完了数', goalProgress: '長期目標の進捗',
      goalProgressCount: '{value} 件完了', noGoalSteps: 'サブタスクはまだありません',
      missingCompletionDates: '完了日が記録されていない古いタスクは、日別の完了数から除いています。',
      releaseHistoryUnavailable: '更新履歴はリリース版で確認できます。',
      updatesHeading: '更新の確認', checkUpdates: '更新を確認', updateSchedule: 'アプリを開いている間は、24時間ごとに更新を自動確認します。',
      checkingUpdates: '更新を確認しています…', upToDate: '最新バージョン（{value}）を使用しています。',
      updateAvailable: '新しいバージョン {value} があります', updateLater: '後で', updateNow: '今すぐ更新',
      updateDescription: '更新するとアプリが再読み込みされます。保存済みの目標、タスク、アイデアの種、設定は保持されます。',
      updateCheckFailed: '更新を確認できませんでした。後でもう一度お試しください。', updatesUnavailable: '公開版またはローカルプレビューで更新を確認できます。',
      updating: '更新を準備しています…', updateFailed: '更新できませんでした。後で再試行するか、設定から更新を確認してください。',
      updateDraft: '編集中の内容を保存または消去してから更新してください。', updateSaveFailed: '変更が保存されていません。保存の問題を解消してから更新してください。',
      archiveItem: '「{value}」をアーカイブ', restoreItem: '「{value}」を元に戻す', deleteItem: '「{value}」を完全に削除',
      emptyArchiveGoals: 'アーカイブされた長期目標はありません。',
      emptyArchiveTasks: 'アーカイブされたタスクはありません。', archived: '「{value}」をアーカイブしました', restored: '「{value}」を元に戻しました',
      deleteHeading: '完全に削除しますか？', delete: '完全に削除', cancel: 'キャンセル', deleted: '「{value}」を完全に削除しました',
      deleteGoalPrompt: '「{value}」と目標メモ、目標内だけにあるサブタスクを完全に削除します。やることリストに追加済みのサブタスクは独立したタスクとして残ります。',
      deleteTaskPrompt: '「{value}」を完全に削除します。',
      deleteLinkedTaskPrompt: 'やることリストから「{value}」を完全に削除します。元の目標にあるサブタスクは残ります。',
      storageReadError: '保存データを読み込めなかったため、サンプルを表示しています。',
      storageWriteError: '保存できませんでした。変更はこのページを開いている間だけ保持されます。',
      retryStorage: '保存を再試行', storageSaved: '保存しました',
      storageConflict: '別のタブでデータが置き換えられたか削除されました。必要に応じてバックアップを出力し、再読み込みしてください。',
      dataSettings: 'バックアップ', localData: 'データはこのブラウザーに保存されます。端末を変更したりサイトのデータを消去したりする前にバックアップを出力してください。',
      exportBackup: 'バックアップを出力', importBackup: 'バックアップを読み込む', importHeading: 'バックアップを読み込みますか？',
      importDescription: 'このブラウザーの目標、タスク、アイデアの種、アプリの設定が置き換わります。', replaceData: 'データを置き換える',
      badBackup: 'バックアップを読み込めません。このアプリから出力した JSON ファイルを選んでください。',
      importFailed: '読み込んだデータを保存できませんでした。', importComplete: 'バックアップを読み込みました。',
      installMessage: '端末にインストールして、アプリのように開けます。',
      installNow: 'インストール', installHelp: 'インストール方法', installDismiss: 'インストール案内を閉じる', installEntry: 'アプリをインストール',
      installGuideIOS: 'Safari でこのページを開き、「共有」から「ホーム画面に追加」を選びます。「Webアプリとして開く」が表示されたらオンにして、「追加」をタップします。',
      installGuideMac: 'Safari の「共有」から「Dockに追加」を選び、「追加」をクリックします。',
      installGuideAndroid: 'Chrome でこのページを開き、右上のメニューからアプリのインストールかホーム画面への追加を選びます。',
      installGuideDesktop: 'アドレスバーかブラウザーのメニューでインストール項目を探してください。表示されない場合は Chrome または Edge で開けます。'
    },
    en: {
      language: 'Language',
      welcomeHeading: 'Start with one thing', welcomeTagline: 'Even big things start with one little square.',
      welcomeStart: 'Open my to-do list', viewWelcome: 'Welcome screen',
      goalsHeading: 'Long-term goals', goalsLink: 'Goals', checklistHeading: 'Tasks',
      emptyGoals: 'No long-term goals yet.', emptyPending: 'No pending tasks.', pendingTasks: 'Pending tasks',
      completedTasks: 'Completed', autoArchiveHint: 'Completed tasks are archived after 24 hours.',
      taskImportance: 'Importance', taskImportanceFor: 'Importance of “{value}”',
      red: 'Red', purple: 'Purple', yellow: 'Yellow', blue: 'Blue', white: 'White', undo: 'Undo',
      moreTaskActions: 'More actions for “{value}”',
      editTask: 'Edit', editTaskHeading: 'Edit task', taskTitle: 'Task name', saveTask: 'Save',
      taskEdited: 'Updated “{value}”',
      add: 'Add', taskPrompt: 'What do you need to do?',
      addTask: 'Add task', confirmTask: 'Confirm', importanceHigh: 'High', importanceLow: 'Low',
      importanceLevel: 'Level {value} of 5', dateToday: 'Today · {value}',
      goalTitle: 'Goal name', deadline: 'Due date (optional)', clearDeadline: 'Clear due date', priority: 'Priority', priorityValue: 'Priority {value}',
      addGoal: 'Add goal', saveGoal: 'Save goal', editGoal: 'Edit goal',
      goalNote: 'Goal notes', notePrompt: 'Capture context, ideas, or how to proceed',
      subtasks: 'Subtasks', stepPrompt: 'What’s the next step?', addStep: 'Add subtask',
      addToTasks: 'Add to tasks', removeFromTasks: 'Remove from tasks', removeFromArchivedTasks: 'Remove archived entry', source: 'From {value}',
      dueToday: 'Due today', daysLeft: '{value} days left', dayLeft: '1 day left',
      daysOverdue: '{value} days late', dayOverdue: '1 day late',
      requireTitle: 'Enter a name', taskAdded: 'Added “{value}”', stepAdded: 'Added subtask “{value}”',
      linkedTaskAdded: 'Added “{value}” to tasks', linkedTaskRemoved: 'Removed “{value}” from tasks',
      navigation: 'Page navigation', home: 'Home', archiveHeading: 'Archived', archive: 'Archive', restore: 'Restore',
      otherHeading: 'Other', ideaSeedsHeading: 'Idea seeds', backToOther: 'Back to Other',
      ideaTitle: 'Idea title (up to 20 characters)', ideaText: 'Idea details (up to 100 characters)',
      ideaPhoto: 'Photo (optional, 1 maximum)', ideaPhotoAlt: 'Idea photo', removeIdeaPhoto: 'Remove photo',
      ideaPhotoLoading: 'Processing photo…', ideaPhotoError: 'Could not read this photo. Choose another image.',
      saveIdea: 'Save seed', emptyIdeas: 'No idea seeds yet.', requireIdeaTitle: 'Enter an idea title',
      ideaTitleTooLong: 'Use 20 characters or fewer for the title', ideaTextTooLong: 'Use 100 characters or fewer for the details',
      ideaStage: 'Growth stage', seed: 'Seed', seedling: 'Seedling', sunflower: 'Mature sunflower', withered: 'Withered',
      requireIdea: 'Enter an idea', ideaAdded: 'Idea seed added', editIdeaHeading: 'Edit idea', ideaEdited: 'Idea saved',
      removeIdea: 'Delete', deleteIdeaPrompt: 'Permanently delete the idea “{value}”?', ideaDeleted: 'Idea deleted',
      settingsHeading: 'Settings', historyHeading: 'Release history', currentVersion: 'Current version {value}',
      viewStatistics: 'View statistics', statisticsHeading: 'Task statistics', backToSettings: 'Back to settings',
      recentlyCompleted: 'Done in 7 days', boardPending: 'Open tasks', redPending: 'Red open tasks',
      completionTrend: 'Tasks completed per day', goalProgress: 'Long-term goal progress',
      goalProgressCount: '{value} complete', noGoalSteps: 'No subtasks yet',
      missingCompletionDates: 'Older tasks without a completion date are excluded from daily counts.',
      releaseHistoryUnavailable: 'Release history is available in published builds.',
      updatesHeading: 'Updates', checkUpdates: 'Check for updates', updateSchedule: 'Checks automatically every 24 hours while the app is open.',
      checkingUpdates: 'Checking for updates…', upToDate: 'You’re on the latest version ({value}).',
      updateAvailable: 'Version {value} is available', updateLater: 'Later', updateNow: 'Update now',
      updateDescription: 'The app will reload. Your saved goals, tasks, idea seeds, and settings will be kept.',
      updateCheckFailed: 'Couldn’t check for updates. Try again later.', updatesUnavailable: 'Open the published app or local preview to check for updates.',
      updating: 'Preparing the update…', updateFailed: 'The update couldn’t finish. Try again later or check for updates in Settings.',
      updateDraft: 'Save or clear your drafts before updating.', updateSaveFailed: 'Your changes are unsaved. Resolve the save issue before updating.',
      archiveItem: 'Archive “{value}”', restoreItem: 'Restore “{value}”', deleteItem: 'Permanently delete “{value}”',
      emptyArchiveGoals: 'No archived goals.',
      emptyArchiveTasks: 'No archived tasks.', archived: 'Archived “{value}”', restored: 'Restored “{value}”',
      deleteHeading: 'Delete permanently?', delete: 'Delete permanently', cancel: 'Cancel', deleted: 'Permanently deleted “{value}”',
      deleteGoalPrompt: 'Permanently delete “{value}”, its notes, and subtasks that only belong to this goal. Subtasks already added to Tasks will be kept as standalone tasks.',
      deleteTaskPrompt: 'Permanently delete “{value}”.',
      deleteLinkedTaskPrompt: 'Permanently remove “{value}” from Tasks. The subtask will remain in its goal.',
      storageReadError: 'Could not load saved data. Sample data is shown.',
      storageWriteError: 'Could not save. Changes are available while this page stays open.', retryStorage: 'Retry saving', storageSaved: 'Saved',
      storageConflict: 'Local data was replaced or cleared in another tab. Export this tab’s backup before refreshing if you want to keep your edits.',
      dataSettings: 'Data backup', localData: 'Data is saved in this browser. Export a backup before switching devices or clearing site data.',
      exportBackup: 'Export backup', importBackup: 'Import backup', importHeading: 'Import backup?',
      importDescription: 'Importing replaces the goals, tasks, idea seeds, and app settings in this browser.', replaceData: 'Replace data',
      badBackup: 'Could not read this backup. Choose a JSON file exported by this app.',
      importFailed: 'Could not save the imported data.', importComplete: 'Backup imported.',
      installMessage: 'Install Tasks to open it like an app.',
      installNow: 'Install app', installHelp: 'How to install', installDismiss: 'Dismiss install tip', installEntry: 'Install app',
      installGuideIOS: 'Open this page in Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if shown, then tap Add.',
      installGuideMac: 'In Safari, click Share, choose Add to Dock, then click Add.',
      installGuideAndroid: 'Open this page in Chrome. From the menu at the top right, choose to install the app or add it to your home screen.',
      installGuideDesktop: 'Look for an install option in the address bar or browser menu. If it’s missing, open this page in Chrome or Edge.'
    }
  };
  let baseline;
  let storageReadFailed = false;
  try {
    baseline = store.read();
  } catch {
    storageReadFailed = true;
  }
  let needsInitialSave = baseline === null;
  if (needsInitialSave && !location.hash) history.replaceState(null, '', '#welcome');
  baseline ??= exampleSnapshot();
  let { goals, checklistTasks, locale, quadrantOpen, epoch, ideaSeeds } = openSnapshot(baseline);
  let pendingSnapshot = baseline;
  let saveInProgress;
  let refreshPending = false;
  let pendingImport;
  let importing = false;
  let nextArchiveAt = Infinity;
  let archiveTimer;
  let pendingUndo;
  let undoTimer;
  let savedNoticeTimer;
  let pendingDeletion;
  let editingTask;
  let editingIdea;
  let statisticsDate;
  let arrivingTaskId;

  function translate(key, value = '') {
    return messages[locale][key].replace('{value}', () => value);
  }

  function localize(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(element => {
      element.textContent = translate(element.dataset.i18n, element.dataset.i18nValue);
    });
    root.querySelectorAll('[data-i18n-label]').forEach(element => {
      element.setAttribute('aria-label', translate(element.dataset.i18nLabel, element.dataset.i18nValue));
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
      element.placeholder = translate(element.dataset.i18nPlaceholder);
    });
    root.querySelectorAll('[data-i18n-alt]').forEach(element => {
      element.alt = translate(element.dataset.i18nAlt);
    });
  }

  function countdown(days) {
    if (days > 0) return translate(days === 1 ? 'dayLeft' : 'daysLeft', days);
    if (days < 0) return translate(days === -1 ? 'dayOverdue' : 'daysOverdue', -days);
    return translate('dueToday');
  }

  function escapeText(text) {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(text).replace(/[&<>"']/g, char => entities[char]);
  }

  function showStorageNotice(key) {
    if (key) storageNotice.dataset.i18n = key;
    else delete storageNotice.dataset.i18n;
    storageNotice.textContent = key ? translate(key) : '';
    storageNotice.hidden = !key;
    retryStorage.hidden = key !== 'storageWriteError';
  }

  function captureState() {
    return snapshotOf({ goals, checklistTasks, locale, quadrantOpen, epoch, ideaSeeds });
  }

  function saveState() {
    pendingSnapshot = captureState();
    return flushSavings();
  }

  function flushSavings() {
    if (saveInProgress) return saveInProgress;
    saveInProgress = (async () => {
      while (needsInitialSave || pendingSnapshot !== baseline) {
        const next = pendingSnapshot;
        try {
          await store.commit(baseline, next, needsInitialSave);
        } catch (error) {
          showStorageNotice(error instanceof StorageChangedError ? 'storageConflict' : 'storageWriteError');
          return false;
        }
        baseline = next;
        needsInitialSave = false;
      }
      showStorageNotice('');
      return true;
    })().finally(() => {
      saveInProgress = undefined;
      refreshSavedState();
    });
    return saveInProgress;
  }

  function displaySnapshot(snapshot) {
    const expanded = new Set([...goalsRoot.querySelectorAll('[data-goal][open]')].map(card => card.dataset.goal));
    ({ goals, checklistTasks, locale, quadrantOpen, epoch, ideaSeeds } = openSnapshot(snapshot));
    baseline = pendingSnapshot = snapshot;
    needsInitialSave = false;
    clearUndo();
    goalsRoot.replaceChildren();
    for (const goal of goals) {
      if (!goal.archived) appendGoal(goal).open = expanded.has(goal.id);
    }
    renderLanguage();
    renderChecklist();
    renderView();
    showStorageNotice('');
  }

  function refreshSavedState() {
    if (!refreshPending || saveInProgress || pendingSnapshot !== baseline || importing || importDialog.open ||
        pendingUndo || taskComposer.open || editTaskDialog.open || editIdeaDialog.open || deleteDialog.open || document.hidden) return;
    const active = document.activeElement;
    if ([goalsRoot, checklistRoot, completedRoot, archiveGoalsRoot, archiveTasksRoot, ideaList]
      .some(container => container.contains(active))) return;
    if (goalsRoot.querySelector('.edit-goal[open]') || [...goalsRoot.querySelectorAll('.add-step input')]
      .some(input => input.value)) return;

    refreshPending = false;
    let latest;
    try { latest = store.read(); } catch { return; }
    if (!latest) {
      if (!needsInitialSave) showStorageNotice('storageConflict');
      return;
    }
    if (JSON.stringify(latest) !== JSON.stringify(baseline)) displaySnapshot(latest);
  }

  function requestStorageRefresh() {
    refreshPending = true;
    refreshSavedState();
  }

  retryStorage.addEventListener('click', async () => {
    if (!await flushSavings()) return;
    showStorageNotice('storageSaved');
    storageNotice.focus({ preventScroll: true });
    clearTimeout(savedNoticeTimer);
    savedNoticeTimer = setTimeout(() => {
      if (storageNotice.dataset.i18n === 'storageSaved' && document.activeElement !== storageNotice) showStorageNotice('');
    }, 4_000);
  });

  storageNotice.addEventListener('blur', () => {
    if (storageNotice.dataset.i18n === 'storageSaved') showStorageNotice('');
  });

  function showBackupNotice(key, error = false) {
    if (key) backupNotice.dataset.i18n = key;
    else delete backupNotice.dataset.i18n;
    backupNotice.textContent = key ? translate(key) : '';
    backupNotice.hidden = !key;
    backupNotice.toggleAttribute('data-error', error);
  }

  document.querySelector('#export-backup').addEventListener('click', async () => {
    await saveInProgress;
    let snapshot = pendingSnapshot;
    if (pendingSnapshot === baseline) {
      try { snapshot = store.read() ?? snapshot; } catch { /* The on-screen data remains exportable. */ }
    }
    const file = new Blob([JSON.stringify(snapshot, null, 2) + '\n'], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `todo-backup-${localDate(new Date())}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  });

  importButton.addEventListener('click', () => backupFile.click());

  backupFile.addEventListener('change', async () => {
    const [file] = backupFile.files;
    backupFile.value = '';
    if (!file) return;
    showBackupNotice();
    importButton.disabled = true;
    try {
      pendingImport = parseSnapshot(await file.text());
      importDialog.returnValue = '';
      importDialog.showModal();
    } catch {
      showBackupNotice('badBackup', true);
    } finally {
      importButton.disabled = false;
      if (!importDialog.open) importButton.focus({ preventScroll: true });
    }
  });

  importDialog.addEventListener('cancel', event => {
    if (importing) event.preventDefault();
  });

  importDialog.querySelector('form').addEventListener('submit', async event => {
    if (event.submitter?.value !== 'import') return;
    event.preventDefault();
    if (importing || !pendingImport) return;
    importing = true;
    const buttons = importDialog.querySelectorAll('button');
    buttons.forEach(button => { button.disabled = true; });
    try {
      await saveInProgress;
      displaySnapshot(await store.replace(pendingImport));
      showBackupNotice('importComplete');
    } catch {
      showBackupNotice('importFailed', true);
    } finally {
      buttons.forEach(button => { button.disabled = false; });
      importing = false;
      importDialog.close();
    }
  });

  importDialog.addEventListener('close', () => {
    pendingImport = undefined;
    importButton.focus({ preventScroll: true });
  });

  function goalFields(goal = { title: '', priority: 'P2', deadline: '' }) {
    const options = priorities.map(priority =>
      `<option ${priority === goal.priority ? 'selected' : ''}>${priority}</option>`).join('');
    return `
      <label class="wide"><span data-i18n="goalTitle"></span><input name="title" value="${escapeText(goal.title)}" maxlength="80" required></label>
      <div class="goal-deadline">
        <label><span data-i18n="deadline"></span><input type="date" name="deadline" value="${escapeText(goal.deadline)}"></label>
        ${goal.deadline ? '<button type="button" class="quiet-action" data-clear-deadline data-i18n="clearDeadline"></button>' : ''}
      </div>
      <label><span data-i18n="priority"></span><select name="priority">${options}</select></label>
      <button type="submit" class="primary-action" data-i18n="${goal.id ? 'saveGoal' : 'addGoal'}"></button>`;
  }

  function taskPriorityOptions(selected) {
    return taskColors.map(color => `<option value="${color}" data-i18n="${color}"
      ${color === selected ? 'selected' : ''}></option>`).join('');
  }

  function taskPriorityControl(task) {
    return priorityControl(taskColor(task),
      `data-task-priority="${task.id}" data-i18n-label="taskImportanceFor" data-i18n-value="${escapeText(task.title)}"`);
  }

  function priorityControl(color, attributes) {
    return `<label class="task-color-control" data-color="${color}">
      <span class="priority-dot" aria-hidden="true"></span>
      <select ${attributes}>
        ${taskPriorityOptions(color)}
      </select>
    </label>`;
  }

  function priorityChoices() {
    return taskColors.map(color => `<label class="priority-choice" data-color="${color}">
      <input type="radio" name="importance" value="${color}" ${color === 'white' ? 'checked' : ''}>
      <span class="priority-dot" aria-hidden="true"></span><span data-i18n="${color}"></span>
    </label>`).join('');
  }

  function archiveButton(action, type, item) {
    const style = action === 'delete' ? 'danger-action' : 'quiet-action';
    return `<button type="button" class="${style}" data-archive-action="${action}" data-item-type="${type}"
      data-item-id="${item.id}" data-i18n="${action}" data-i18n-label="${action}Item"
      data-i18n-value="${escapeText(item.title)}"></button>`;
  }

  function taskContent(task, origin, { archived = false, deadlineLabel = '' } = {}) {
    const title = escapeText(task.title);
    return `<div class="task-content">
      <label class="task-toggle">
        <input type="checkbox" aria-label="${title}" ${task.done ? 'checked' : ''}
          ${archived ? 'disabled' : `data-task="${task.id}"`}>
      </label>
      <span class="task-text">
        <span class="task-title">${title}</span>
        ${origin ? `<span class="source" data-i18n="source" data-i18n-value="${escapeText(origin.title)}"></span>` : ''}
        ${deadlineLabel}
      </span>
    </div>`;
  }

  function taskMenu(task, actions) {
    return `<details class="task-menu">
      <summary data-i18n-label="moreTaskActions" data-i18n-value="${escapeText(task.title)}"><span aria-hidden="true">⋯</span></summary>
      <div class="task-menu-panel">${actions}</div>
    </details>`;
  }

  function taskRow(task, inGoal = false) {
    const origin = inGoal ? null : goals.find(goal => goal.id === task.goalId);
    const inChecklist = inGoal && checklistTasks.includes(task);
    const deadlineLabel = task.deadline
      ? `<time class="countdown task-countdown" datetime="${task.deadline}"></time>`
      : '';
    const edit = `<button type="button" data-edit-task="${task.id}" data-i18n="editTask"></button>`;
    const controls = inGoal
      ? `<button type="button" class="secondary" data-plan="${task.id}" data-i18n="${planMessage(task, inChecklist)}"
        ${!inChecklist && task.done ? 'disabled' : ''}></button>${taskMenu(task, edit)}`
      : `${deadlineLabel}${taskPriorityControl(task)}${taskMenu(task, edit + archiveButton('archive', 'task', task))}`;
    return `<li class="task ${inGoal ? 'goal-task' : 'checklist-task'}" data-row-task="${task.id}">
      ${taskContent(task, origin, { deadlineLabel: inGoal ? deadlineLabel : '' })}
      <div class="row-actions">${controls}</div>
    </li>`;
  }

  function renderSteps(goal, card) {
    const steps = card.querySelector('.steps');
    steps.innerHTML = goal.steps.map(task => taskRow(task, true)).join('');
    localize(steps);
    renderCountdowns(steps);
  }

  function goalSummary(goal) {
    return `<summary data-priority="${goal.priority}">
      <span class="goal-title">${escapeText(goal.title)}</span>
      <span class="goal-meta">
        <span class="badge" data-i18n-label="priorityValue" data-i18n-value="${goal.priority}">${goal.priority}</span>
        ${goal.deadline ? `<time class="countdown" datetime="${goal.deadline}"></time>` : ''}
      </span>
      <span class="arrow" aria-hidden="true"></span>
    </summary>`;
  }

  function renderGoal(goal, card) {
    card.dataset.goal = goal.id;
    card.innerHTML = `${goalSummary(goal)}
      <div class="goal-body">
        <div class="section-head">
          <h3 id="steps-${goal.id}" data-i18n="subtasks"></h3>
          ${archiveButton('archive', 'goal', goal)}
        </div>
        <ul class="steps" aria-labelledby="steps-${goal.id}"></ul>
        <form class="add-row add-step">
          <label class="visually-hidden" for="step-${goal.id}" data-i18n="stepPrompt"></label>
          <input id="step-${goal.id}" name="title" maxlength="160" data-i18n-placeholder="stepPrompt" required>
          <button type="submit" class="secondary" data-i18n="addStep"></button>
          <label class="task-deadline-field">
            <span data-i18n="deadline"></span><input type="date" name="deadline" max="9999-12-31">
          </label>
        </form>
        <label class="note-label" for="note-${goal.id}" data-i18n="goalNote"></label>
        <textarea id="note-${goal.id}" data-i18n-placeholder="notePrompt"></textarea>
        <details class="edit-goal"><summary><span data-i18n="editGoal"></span><span class="arrow" aria-hidden="true"></span></summary>
          <form class="goal-form edit-fields">${goalFields(goal)}</form>
        </details>
      </div>`;
    card.querySelector('textarea').value = goal.note;
    localize(card);
    renderSteps(goal, card);
    renderCountdowns(card.querySelector('summary'));
  }

  function appendGoal(goal) {
    const card = document.createElement('details');
    card.className = 'goal';
    renderGoal(goal, card);
    const next = goals.slice(goals.indexOf(goal) + 1).find(item => !item.archived);
    const nextCard = next ? goalsRoot.querySelector(`[data-goal="${next.id}"]`) : null;
    goalsRoot.insertBefore(card, nextCard);
    return card;
  }

  function renderChecklist(feedbackTask) {
    const now = Date.now();
    const pending = [];
    const completed = [];
    nextArchiveAt = Infinity;
    for (const task of checklistTasks) {
      const archiveAt = taskArchiveAt(task);
      if (archiveAt <= now) continue;
      if (task.done) {
        completed.push(task);
        nextArchiveAt = Math.min(nextArchiveAt, archiveAt);
      } else {
        pending.push(task);
      }
    }

    const focused = document.activeElement;
    const list = focused.closest('#checklist-tasks, #completed-tasks');
    const row = list && focused.closest('[data-row-task]');
    const sibling = row && (row.nextElementSibling ?? row.previousElementSibling);
    const selector = focused.matches('select') ? 'select' : focused.matches('summary') ? 'summary' : 'input';

    checklistRoot.innerHTML = orderedChecklist(pending, { byDeadline: true }).map(task => taskRow(task)).join('');
    if (arrivingTaskId) checklistRoot.querySelector(`[data-row-task="${arrivingTaskId}"]`)?.classList.add('task-in-flight');
    completedRoot.innerHTML = orderedChecklist(completed).map(task => taskRow(task)).join('');
    localize(checklistRoot);
    localize(completedRoot);
    renderCountdowns(homeView);
    document.querySelector('#no-tasks').hidden = pending.length > 0;
    const count = new Intl.NumberFormat(locale).format(completed.length);
    const showFeedback = feedbackTask && !homeView.hidden;
    if (completedCount.textContent !== count) {
      if (showFeedback && completed.length) {
        const value = document.createElement('span');
        value.textContent = count;
        completedCount.replaceChildren(value);
      } else {
        completedCount.textContent = count;
      }
    }
    completedSection.hidden = completed.length === 0;
    if (completedSection.hidden) completedSection.open = false;

    if (showFeedback && (!feedbackTask.done || completedSection.open)) {
      const targetList = feedbackTask.done ? completedRoot : checklistRoot;
      targetList.querySelector(`[data-row-task="${feedbackTask.id}"]`)?.classList.add('task-arrived');
    }

    if (row) {
      const sameRow = list.querySelector(`[data-row-task="${row.dataset.rowTask}"] ${selector}`);
      const neighbor = sibling && list.querySelector(`[data-row-task="${sibling.dataset.rowTask}"] input`);
      const otherRow = homeView.querySelector(`[data-row-task="${row.dataset.rowTask}"] input`);
      const destination = sameRow ?? neighbor ?? (otherRow?.getClientRects().length ? otherRow : null)
        ?? (completedSection.hidden ? addTaskTrigger : completedToggle);
      destination.focus({ preventScroll: true });
    } else if (focused === completedToggle && completedSection.hidden) {
      addTaskTrigger.focus({ preventScroll: true });
    }

    clearTimeout(archiveTimer);
    if (Number.isFinite(nextArchiveAt)) {
      archiveTimer = setTimeout(() => {
        if (Date.now() >= nextArchiveAt) refreshDueArchive();
        else renderChecklist();
      }, Math.min(2_147_483_647, Math.max(1, nextArchiveAt - Date.now())));
    }
  }

  function refreshDueArchive() {
    if (Date.now() < nextArchiveAt) return;
    renderChecklist();
    if (!archiveView.hidden) renderArchivedTasks();
    if (!goalsView.hidden) checklistTasks.forEach(syncPlanButton);
  }

  function planMessage(task, inChecklist) {
    if (!inChecklist) return 'addToTasks';
    return isTaskArchived(task) ? 'removeFromArchivedTasks' : 'removeFromTasks';
  }

  function syncPlanButton(task) {
    const button = goalsRoot.querySelector(`[data-plan="${task.id}"]`);
    if (!button) return;
    const inChecklist = checklistTasks.includes(task);
    button.dataset.i18n = planMessage(task, inChecklist);
    button.textContent = translate(button.dataset.i18n);
    button.disabled = task.done && !inChecklist;
  }

  function removeFromChecklist(task, index) {
    const previous = checklistTasks[index - 1];
    const following = checklistTasks[index + 1];
    const planDate = task.planDate;
    const wasArchived = task.checklistArchived;
    checklistTasks.splice(index, 1);
    delete task.planDate;
    delete task.checklistArchived;
    saveState();
    syncPlanButton(task);
    renderChecklist();

    offerUndo(task, 'linkedTaskRemoved', () => {
      if (checklistTasks.includes(task) || !goals.some(goal => goal.steps.includes(task))) return;
      const previousIndex = checklistTasks.indexOf(previous);
      const followingIndex = checklistTasks.indexOf(following);
      const position = followingIndex >= 0 ? followingIndex
        : previousIndex >= 0 ? previousIndex + 1 : Math.min(index, checklistTasks.length);
      checklistTasks.splice(position, 0, task);
      if (planDate) task.planDate = planDate;
      if (wasArchived) task.checklistArchived = true;
      saveState();
      syncPlanButton(task);
      renderChecklist();
      if (!archiveView.hidden) renderArchive();
      const focusTarget = archiveView.hidden
        ? (!goalsView.hidden ? goalsRoot.querySelector(`[data-plan="${task.id}"]`) : null)
          ?? document.querySelector(`#${currentPage()}-view h1`)
        : document.querySelector('#archive-heading');
      focusTarget.focus({ preventScroll: true });
      status.textContent = translate('linkedTaskAdded', task.title);
    });
  }

  function goalArchiveActions(goal) {
    return `<div class="task-actions archive-goal-actions">
      ${archiveButton('restore', 'goal', goal)}${archiveButton('delete', 'goal', goal)}
    </div>`;
  }

  function archivedTaskRow(task, inGoal) {
    const origin = inGoal ? null : goals.find(goal => goal.id === task.goalId);
    const color = taskColor(task);
    const actions = inGoal ? '' : `<div class="row-actions">
      <span class="archive-priority" data-color="${color}">
        <span class="priority-dot" aria-hidden="true"></span><span data-i18n="${color}"></span>
      </span>
      ${taskMenu(task, archiveButton('restore', 'task', task) + archiveButton('delete', 'task', task))}
    </div>`;
    return `<li class="task archive-task" data-row-task="${task.id}">
      ${taskContent(task, origin, { archived: true })}
      ${actions}
    </li>`;
  }

  function renderArchivedTasks() {
    const now = Date.now();
    const archivedTasks = orderedChecklist(checklistTasks).filter(task => isTaskArchived(task, now));
    const menu = archiveTasksRoot.querySelector('.task-menu[open]');
    const focusedRow = document.activeElement.closest('#archived-tasks [data-row-task]');
    const action = document.activeElement.dataset.archiveAction;
    archiveTasksRoot.innerHTML = archivedTasks.map(task => archivedTaskRow(task, false)).join('');
    document.querySelector('#no-archived-tasks').hidden = archivedTasks.length > 0;
    localize(archiveTasksRoot);
    if (focusedRow) {
      const updated = archiveTasksRoot.querySelector(`[data-row-task="${focusedRow.dataset.rowTask}"] .task-menu`);
      if (updated) {
        updated.open = menu?.closest('[data-row-task]') === focusedRow;
        (action ? updated.querySelector(`[data-archive-action="${action}"]`) : updated.querySelector('summary'))
          .focus({ preventScroll: true });
      }
    }
  }

  function renderArchive() {
    const expanded = new Set([...archiveGoalsRoot.querySelectorAll('details[open]')].map(card => card.dataset.archivedGoal));
    const archivedGoals = goals.filter(goal => goal.archived);
    archiveGoalsRoot.innerHTML = archivedGoals.map(goal => `
      <details class="goal" data-archived-goal="${goal.id}" ${expanded.has(goal.id) ? 'open' : ''}>
        ${goalSummary(goal)}
        <div class="goal-body">
          ${goal.note ? `<h3 data-i18n="goalNote"></h3><p class="archive-note">${escapeText(goal.note)}</p>` : ''}
          ${goal.steps.length ? `<h3 id="archived-steps-${goal.id}" data-i18n="subtasks"></h3>
            <ul aria-labelledby="archived-steps-${goal.id}">${goal.steps.map(task => archivedTaskRow(task, true)).join('')}</ul>` : ''}
          ${goalArchiveActions(goal)}
        </div>
      </details>`).join('');
    document.querySelector('#no-archived-goals').hidden = archivedGoals.length > 0;
    renderArchivedTasks();
    localize(archiveView);
    renderCountdowns(archiveGoalsRoot);
  }

  function renderStatistics(now = new Date()) {
    const { days, completed, pending, redPending, missingCompletionDates, goalProgress } =
      taskStatistics({ goals, checklistTasks }, now);
    statisticsDate = days.at(-1).date;
    const number = new Intl.NumberFormat(locale);
    const dayLabel = new Intl.DateTimeFormat(locale, { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
    document.querySelector('#statistics-completed').textContent = number.format(completed);
    document.querySelector('#statistics-pending').textContent = number.format(pending);
    const redCount = document.querySelector('#statistics-red-pending');
    redCount.textContent = number.format(redPending);
    redCount.toggleAttribute('data-has-red', redPending > 0);

    const peak = Math.max(1, ...days.map(day => day.completed));
    document.querySelector('#statistics-chart').innerHTML = days.map(({ date, completed: count }) => `
      <li>
        <time datetime="${date}">${dayLabel.format(new Date(date))}</time>
        <span class="statistics-chart-count">${number.format(count)}</span>
        <span class="statistics-chart-track" aria-hidden="true">
          <span style="block-size: ${count / peak * 100}%"></span>
        </span>
      </li>`).join('');
    document.querySelector('#statistics-date-note').hidden = !missingCompletionDates;

    document.querySelector('#statistics-goals').innerHTML = goalProgress.map(({ title, completed: count, total }, index) => {
      const titleId = `statistics-goal-${index}`;
      const summary = total ? translate('goalProgressCount', `${number.format(count)} / ${number.format(total)}`)
        : translate('noGoalSteps');
      return `<li>
        <div class="statistics-goal-header">
          <h3 id="${titleId}">${escapeText(title)}</h3>
          <span>${escapeText(summary)}</span>
        </div>
        ${total ? `<progress aria-labelledby="${titleId}" max="${total}" value="${count}"></progress>` : ''}
      </li>`;
    }).join('');
    document.querySelector('#statistics-no-goals').hidden = goalProgress.length > 0;
  }

  function renderIdeaSeeds() {
    const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
    ideaList.innerHTML = orderedIdeaSeeds(ideaSeeds).map(idea => {
      const date = new Date(idea.addedAt);
      const descriptionId = `description-${idea.id}`;
      const stages = ideaStages.map(stage => `<option value="${stage}" data-i18n="${stage}"
        ${idea.stage === stage ? 'selected' : ''}></option>`).join('');
      return `<li class="idea-row" data-idea="${idea.id}">
        ${idea.title ? `<h2 class="idea-title" id="${descriptionId}">${escapeText(idea.title)}</h2>` : ''}
        <p class="idea-text"${idea.title ? '' : ` id="${descriptionId}"`}>${escapeText(idea.text)}</p>
        ${idea.photo ? `<img class="idea-photo" src="${escapeText(idea.photo)}" alt="${escapeText(translate('ideaPhotoAlt'))}" loading="lazy">` : ''}
        <div class="idea-meta">
          <time datetime="${date.toISOString()}">${dateFormat.format(date)}</time>
          <div class="task-actions">
            <select class="idea-stage" data-idea-stage data-i18n-label="ideaStage" aria-describedby="${descriptionId}">${stages}</select>
            ${priorityControl(idea.color, `data-idea-color data-i18n-label="taskImportance" aria-describedby="${descriptionId}"`)}
            <button type="button" class="quiet-action" data-edit-idea data-i18n="editTask" aria-describedby="${descriptionId}"></button>
            <button type="button" class="danger-action" data-delete-idea data-i18n="removeIdea" aria-describedby="${descriptionId}"></button>
          </div>
        </div>
      </li>`;
    }).join('');
    localize(ideaList);
    document.querySelector('#no-ideas').hidden = ideaSeeds.length > 0;
  }

  function renderView(focusHeading = false) {
    const page = currentPage();
    const parentPage = { 'idea-seeds': 'other', statistics: 'settings' }[page];
    const views = { welcome: welcomeView, home: homeView, goals: goalsView, archive: archiveView, other: otherView,
      'idea-seeds': ideaSeedsView, settings: settingsView, statistics: statisticsView };
    for (const [name, view] of Object.entries(views)) {
      const active = name === page;
      view.hidden = !active;
      pageHeadings[name].hidden = !active;
      const link = document.querySelector(`#${name}-link`);
      if (active) link?.setAttribute('aria-current', 'page');
      else if (name === parentPage) link.setAttribute('aria-current', 'location');
      else link?.removeAttribute('aria-current');
    }
    renderPageTitle();
    if (page === 'archive') renderArchive();
    if (page === 'goals') checklistTasks.forEach(syncPlanButton);
    if (page === 'idea-seeds') renderIdeaSeeds();
    if (page === 'statistics') renderStatistics();
    if (focusHeading) {
      window.scrollTo(0, 0);
      pageHeadings[page].focus({ preventScroll: true });
    }
  }

  function currentPage() {
    const page = location.hash.slice(1);
    return ['welcome', 'goals', 'archive', 'other', 'idea-seeds', 'settings', 'statistics'].includes(page) ? page : 'home';
  }

  function renderPageTitle() {
    document.title = translate(pageHeadings[currentPage()].dataset.i18n);
  }

  function clearUndo(item) {
    if (item && pendingUndo?.item !== item) return;
    clearTimeout(undoTimer);
    pendingUndo = undefined;
    undoNotice.hidden = true;
    delete undoMessage.dataset.i18n;
    delete undoMessage.dataset.i18nValue;
    undoMessage.textContent = '';
  }

  function restartUndoTimer() {
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      if (!undoNotice.contains(document.activeElement)) clearUndo();
    }, 10_000);
  }

  function offerUndo(item, message, restore) {
    pendingUndo = { item, restore };
    undoMessage.dataset.i18n = message;
    undoMessage.dataset.i18nValue = item.title;
    undoNotice.hidden = false;
    undoMessage.textContent = translate(message, item.title);
    status.textContent = undoMessage.textContent;
    restartUndoTimer();
  }

  document.querySelector('#undo-action').addEventListener('click', () => {
    const action = pendingUndo;
    clearUndo();
    action?.restore();
    if (!statisticsView.hidden) renderStatistics();
  });

  undoNotice.addEventListener('focusout', () => {
    if (pendingUndo) restartUndoTimer();
  });

  function setArchived(item, type, archived, undoing = false) {
    const isGoal = type === 'goal';
    const field = isGoal ? 'archived' : 'checklistArchived';
    if (archived) item[field] = true;
    else {
      clearUndo(item);
      if (isGoal || undoing) delete item[field];
      else restoreTask(item);
    }
    if (!isGoal && archived) delete item.planDate;
    saveState();

    if (isGoal) {
      if (archived) goalsRoot.querySelector(`[data-goal="${item.id}"]`).remove();
      else appendGoal(item);
    } else {
      const checkbox = goalsRoot.querySelector(`input[data-task="${item.id}"]`);
      if (checkbox) checkbox.checked = item.done;
      syncPlanButton(item);
      renderChecklist(archived ? undefined : item);
    }

    if (!archiveView.hidden) renderArchive();
    const heading = archiveView.hidden ? `#${currentPage()}-view h1`
      : (isGoal ? '#archived-goals-heading' : '#archived-tasks-heading');
    document.querySelector(heading).focus({ preventScroll: true });
    if (archived) {
      offerUndo(item, 'archived', () => {
        const entries = isGoal ? goals : checklistTasks;
        if (entries.includes(item) && item[field]) setArchived(item, type, false, true);
      });
    } else {
      status.textContent = translate('restored', item.title);
    }
  }

  function deleteArchived(item, type) {
    clearUndo(item);
    if (type === 'goal') {
      for (const step of item.steps) {
        if (checklistTasks.includes(step)) step.goalId = null;
      }
      goals.splice(goals.indexOf(item), 1);
    } else {
      checklistTasks.splice(checklistTasks.indexOf(item), 1);
      delete item.checklistArchived;
      delete item.planDate;
      delete item.taskPriority;
      delete item.addedAt;
      delete item.importance;
      delete item.urgency;
      syncPlanButton(item);
    }
    saveState();
    renderChecklist();
    renderArchive();
    document.querySelector(type === 'goal' ? '#archived-goals-heading' : '#archived-tasks-heading').focus({ preventScroll: true });
    status.textContent = translate('deleted', item.title);
  }

  function requireText(input, message) {
    const text = input.value.trim();
    if (!text) {
      input.setCustomValidity(translate(message));
      input.reportValidity();
    }
    return text;
  }

  function requireTitle(input) {
    return requireText(input, 'requireTitle');
  }

  function saveGoalFields(form, goal) {
    const title = requireTitle(form.elements.title);
    if (!title) return null;
    const { deadline, priority } = form.elements;
    if (goal) Object.assign(goal, { title, deadline: deadline.value, priority: priority.value });
    return goal ?? makeGoal(title, priority.value, deadline.value);
  }

  document.addEventListener('input', event => {
    if (event.target.matches('input[name="title"], input[name="ideaTitle"], textarea[name="ideaText"]')) {
      event.target.setCustomValidity('');
      delete event.target.dataset.ideaError;
    }
    const feedback = event.target.form?.nextElementSibling;
    if (feedback?.matches('.form-feedback') && feedback.textContent) {
      feedback.textContent = '';
      delete feedback.dataset.i18n;
      delete feedback.dataset.i18nValue;
    }
    if (event.target.matches('.goal textarea')) {
      const goal = goals.find(item => item.id === event.target.closest('.goal').dataset.goal);
      goal.note = event.target.value;
      saveState();
    }
  });

  document.addEventListener('click', event => {
    if (event.target.closest('.view-nav a, #language')) navigator.vibrate?.(12);
  });

  languagePicker.addEventListener('change', () => {
    locale = languagePicker.value;
    renderLanguage();
    renderChecklist();
    if (!ideaSeedsView.hidden) renderIdeaSeeds();
    if (!statisticsView.hidden) renderStatistics();
    saveState();
  });

  document.querySelector('#view-statistics').addEventListener('click', () => { location.hash = 'statistics'; });
  document.querySelector('#statistics-back').addEventListener('click', () => { location.hash = 'settings'; });

  function getIdeaPhoto(form) {
    return form.querySelector('.idea-photo-preview img').getAttribute('src') ?? undefined;
  }

  function showIdeaPhoto(form, photo) {
    const preview = form.querySelector('.idea-photo-preview');
    const image = preview.querySelector('img');
    if (photo) image.src = photo;
    else image.removeAttribute('src');
    preview.hidden = !photo;
  }

  function showIdeaPhotoNotice(form, key) {
    const notice = form.querySelector('.idea-photo-notice');
    if (key) notice.dataset.i18n = key;
    else delete notice.dataset.i18n;
    notice.textContent = key ? translate(key) : '';
    notice.hidden = !key;
  }

  async function readIdeaPhoto(file) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { alpha: false });
      for (const maxSide of [960, 480]) {
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const photo = canvas.toDataURL('image/jpeg', 0.75);
        if (isIdeaPhoto(photo)) return photo;
      }
      throw new Error('Idea photo exceeds the storage limit');
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function clearIdeaFile(form) {
    form.elements.ideaPhoto.value = '';
    form.querySelector('[type="submit"]').disabled = false;
    showIdeaPhotoNotice(form);
  }

  for (const form of [addIdeaForm, editIdeaForm]) {
    const input = form.elements.ideaPhoto;
    const submit = form.querySelector('[type="submit"]');
    input.addEventListener('change', async () => {
      const [file] = input.files;
      if (!file) {
        clearIdeaFile(form);
        return;
      }
      submit.disabled = true;
      showIdeaPhotoNotice(form, 'ideaPhotoLoading');
      let photo;
      try { photo = await readIdeaPhoto(file); } catch { /* Keep the previous photo if decoding fails. */ }
      if (input.files[0] !== file) return;
      if (photo) {
        submit.disabled = false;
        showIdeaPhotoNotice(form);
        showIdeaPhoto(form, photo);
      } else {
        clearIdeaFile(form);
        showIdeaPhotoNotice(form, 'ideaPhotoError');
      }
    });
    form.querySelector('[data-remove-idea-photo]').addEventListener('click', () => {
      clearIdeaFile(form);
      showIdeaPhoto(form);
      input.focus();
    });
  }

  function loadIdeaForm(form, idea) {
    form.reset();
    clearIdeaFile(form);
    showIdeaPhoto(form, idea?.photo);
    const { ideaTitle, ideaText } = form.elements;
    ideaTitle.value = idea?.title ?? '';
    ideaText.value = idea?.text ?? '';
    for (const input of [ideaTitle, ideaText]) {
      input.setCustomValidity('');
      delete input.dataset.ideaError;
    }
  }

  function validateIdeaField(input, limit, requiredMessage, limitMessage) {
    const value = input.value.trim();
    const error = !value ? requiredMessage : !ideaTextFits(value, limit) ? limitMessage : '';
    if (!error) return value;
    input.dataset.ideaError = error;
    input.setCustomValidity(translate(error));
    input.reportValidity();
    return null;
  }

  function readIdeaForm(form) {
    if (form.querySelector('[type="submit"]').disabled) return null;
    const { ideaTitle, ideaText } = form.elements;
    const title = validateIdeaField(ideaTitle, ideaTitleLimit, 'requireIdeaTitle', 'ideaTitleTooLong');
    if (!title) return null;
    const text = validateIdeaField(ideaText, ideaTextLimit, 'requireIdea', 'ideaTextTooLong');
    return text ? { title, text, photo: getIdeaPhoto(form) } : null;
  }

  addIdeaForm.addEventListener('submit', async event => {
    event.preventDefault();
    const details = readIdeaForm(addIdeaForm);
    if (!details) return;
    ideaSeeds.push(makeIdeaSeed(details, addIdeaForm.elements.importance.value));
    const saved = saveState();
    renderIdeaSeeds();
    loadIdeaForm(addIdeaForm);
    addIdeaForm.elements.ideaTitle.focus();
    if (await saved) status.textContent = translate('ideaAdded');
  });

  ideaList.addEventListener('change', event => {
    const select = event.target.closest('[data-idea-stage], [data-idea-color]');
    if (!select) return;
    const idea = ideaSeeds.find(entry => entry.id === select.closest('[data-idea]').dataset.idea);
    if (select.hasAttribute('data-idea-stage')) {
      if (!ideaStages.includes(select.value)) return;
      idea.stage = select.value;
    } else {
      if (!taskColors.includes(select.value)) return;
      idea.color = select.value;
      const wasFocused = document.activeElement === select;
      renderIdeaSeeds();
      if (wasFocused) ideaList.querySelector(`[data-idea="${idea.id}"] [data-idea-color]`).focus();
    }
    saveState();
  });

  ideaList.addEventListener('click', event => {
    const button = event.target.closest('[data-edit-idea], [data-delete-idea]');
    if (!button) return;
    const idea = ideaSeeds.find(entry => entry.id === button.closest('[data-idea]').dataset.idea);
    if (button.hasAttribute('data-edit-idea')) {
      editingIdea = idea;
      loadIdeaForm(editIdeaForm, idea);
      editIdeaDialog.showModal();
    } else {
      const firstLine = idea.title ?? idea.text.split('\n', 1)[0];
      const excerpt = firstLine.length > 80 ? `${firstLine.slice(0, 80)}…` : firstLine;
      confirmDeletion(idea, 'idea', button, 'deleteIdeaPrompt', excerpt);
    }
  });

  document.querySelector('#cancel-edit-idea').addEventListener('click', () => editIdeaDialog.close());

  editIdeaForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!editingIdea) return;
    const details = readIdeaForm(editIdeaForm);
    if (!details) return;
    editIdeaDialog.close();
    if (Object.entries(details).every(([field, value]) => editingIdea[field] === value)) return;
    Object.assign(editingIdea, details);
    if (!details.photo) delete editingIdea.photo;
    const saved = saveState();
    renderIdeaSeeds();
    if (await saved) status.textContent = translate('ideaEdited');
  });

  editIdeaDialog.addEventListener('close', () => {
    const idea = editingIdea;
    editingIdea = undefined;
    loadIdeaForm(editIdeaForm);
    if (idea && !ideaSeedsView.hidden) {
      ideaList.querySelector(`[data-idea="${idea.id}"] [data-edit-idea]`)?.focus({ preventScroll: true });
    }
  });

  function closeTaskMenus(except) {
    document.querySelectorAll('.task-menu[open]').forEach(menu => {
      if (menu !== except) menu.open = false;
    });
  }

  document.addEventListener('toggle', event => {
    const menu = event.target;
    if (!menu.matches('.task-menu[open]')) return;
    closeTaskMenus(menu);
    const trigger = menu.querySelector('summary').getBoundingClientRect();
    const panelHeight = menu.querySelector('.task-menu-panel').offsetHeight + 4;
    menu.classList.toggle('opens-up', trigger.bottom + panelHeight > innerHeight && trigger.top >= panelHeight);
  }, true);

  document.addEventListener('click', event => closeTaskMenus(event.target.closest('.task-menu')));

  document.addEventListener('focusin', event => {
    if (!deleteDialog.contains(event.target)) closeTaskMenus(event.target.closest('.task-menu'));
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = event.target.closest('.task-menu[open]');
    if (menu) {
      menu.open = false;
      menu.querySelector('summary').focus();
      event.preventDefault();
    } else if (addGoalForm.contains(event.target)) {
      addGoalToggle.click();
      addGoalToggle.focus();
      event.preventDefault();
    }
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-edit-task]');
    if (!button || editTaskDialog.open) return;
    const card = button.closest('[data-goal]');
    const tasks = card ? goals.find(goal => goal.id === card.dataset.goal)?.steps : checklistTasks;
    const task = tasks?.find(item => item.id === button.dataset.editTask);
    if (!task) return;
    editingTask = task;
    editTaskInput.setCustomValidity('');
    editTaskInput.value = task.title;
    editTaskDeadline.value = task.deadline ?? '';
    clearTaskDeadline.hidden = !editTaskDeadline.value;
    button.closest('.task-menu').open = false;
    editTaskDialog.showModal();
    editTaskInput.select();
  });

  document.querySelector('#cancel-edit-task').addEventListener('click', () => editTaskDialog.close());

  editTaskDeadline.addEventListener('input', () => {
    clearTaskDeadline.hidden = !editTaskDeadline.value;
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-clear-deadline]');
    if (!button) return;
    const deadline = button.form.elements.deadline;
    deadline.value = '';
    deadline.focus();
    if (button === clearTaskDeadline) button.hidden = true;
  });

  editTaskForm.addEventListener('submit', event => {
    event.preventDefault();
    const title = requireTitle(editTaskInput);
    if (!title || !editingTask) return;
    const deadline = editTaskDeadline.value;
    if (title !== editingTask.title || deadline !== (editingTask.deadline ?? '')) {
      editingTask.title = title;
      if (deadline) editingTask.deadline = deadline;
      else delete editingTask.deadline;
      saveState();
      renderChecklist();
      const card = goalsRoot.querySelector(`[data-goal="${editingTask.goalId}"]`);
      if (card) renderSteps(goals.find(goal => goal.id === editingTask.goalId), card);
      status.textContent = translate('taskEdited', title);
    }
    editTaskDialog.close();
  });

  editTaskDialog.addEventListener('close', () => {
    const task = editingTask;
    editingTask = undefined;
    if (!task) return;
    const view = homeView.hidden ? goalsView : homeView;
    if (view.hidden) return;
    const trigger = view.querySelector(`[data-row-task="${task.id}"] .task-menu > summary`);
    const fallback = view === homeView ? addTaskTrigger : pageHeadings.goals;
    (trigger?.getClientRects().length ? trigger : fallback).focus({ preventScroll: true });
  });

  function confirmDeletion(item, type, returnFocus, prompt, value = item.title) {
    pendingDeletion = { item, type, returnFocus };
    deleteDescription.textContent = translate(prompt, value);
    deleteDialog.returnValue = '';
    deleteDialog.showModal();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-archive-action]');
    if (!button) return;
    const { archiveAction, itemType, itemId } = button.dataset;
    const entries = itemType === 'goal' ? goals : checklistTasks;
    const item = entries.find(entry => entry.id === itemId);
    if (!item) return;
    const archived = itemType === 'goal' ? item.archived : isTaskArchived(item);

    if (archiveAction === 'archive' && !archived) setArchived(item, itemType, true);
    if (archiveAction === 'restore' && archived) setArchived(item, itemType, false);
    if (archiveAction === 'delete' && archived && !deleteDialog.open) {
      const menu = button.closest('.task-menu');
      const prompt = itemType === 'goal' ? 'deleteGoalPrompt'
        : item.goalId ? 'deleteLinkedTaskPrompt' : 'deleteTaskPrompt';
      confirmDeletion(item, itemType, menu?.querySelector('summary') ?? button, prompt);
      if (menu) menu.open = false;
    }
  });

  deleteDialog.addEventListener('close', () => {
    const deletion = pendingDeletion;
    pendingDeletion = undefined;
    if (!deletion) return;
    if (deletion.type === 'idea') {
      if (deleteDialog.returnValue === 'delete') {
        ideaSeeds.splice(ideaSeeds.indexOf(deletion.item), 1);
        saveState();
        renderIdeaSeeds();
        if (!ideaSeedsView.hidden) addIdeaForm.elements.ideaTitle.focus({ preventScroll: true });
        status.textContent = translate('ideaDeleted');
      } else if (!ideaSeedsView.hidden) {
        deletion.returnFocus.focus({ preventScroll: true });
      }
      return;
    }
    if (deleteDialog.returnValue === 'delete') deleteArchived(deletion.item, deletion.type);
    else if (!archiveView.hidden) {
      const returnFocus = deletion.returnFocus.isConnected ? deletion.returnFocus
        : archiveTasksRoot.querySelector(`[data-row-task="${deletion.item.id}"] summary`);
      returnFocus?.focus({ preventScroll: true });
    }
  });

  addGoalToggle.addEventListener('click', () => {
    const open = addGoalForm.hidden;
    addGoalForm.hidden = !open;
    addGoalToggle.setAttribute('aria-expanded', String(open));
    if (open) addGoalForm.elements.title.focus();
  });

  addGoalForm.addEventListener('submit', event => {
    event.preventDefault();
    const goal = saveGoalFields(addGoalForm);
    if (!goal) return;
    goals.push(goal);
    saveState();
    const card = appendGoal(goal);
    addGoalForm.reset();
    addGoalForm.hidden = true;
    addGoalToggle.setAttribute('aria-expanded', 'false');
    card.open = true;
    card.querySelector('.add-step input').focus();
  });

  const composerPosition = taskComposer.querySelector('.task-composer-position');
  const composerTether = taskComposer.querySelector('.task-composer-tether');
  const composerClose = taskComposer.querySelector('#close-task-composer');
  const composerCancel = taskComposer.querySelector('#cancel-add-task');
  const importanceSlider = document.querySelector('#add-task-importance');
  const importanceScale = importanceSlider.querySelector('.task-importance-scale');
  const importanceThumb = importanceScale.querySelector('.task-importance-thumb');
  const lastImportance = taskColors.length - 1;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const deadlineTrigger = document.querySelector('#open-task-deadline');
  const deadlineLabel = document.querySelector('#task-draft-deadline');
  const dateWheel = document.querySelector('#task-date-wheel');
  const clearDraftDeadline = document.querySelector('#clear-task-draft-deadline');
  const dayMs = 86_400_000;
  const datePageSize = 60;
  let taskImportance = lastImportance;
  let taskDeadline = '';
  let importanceDrag;
  let importanceBounce;
  let composerEntrance;
  let tetherEntrance;
  let composerExit;
  let firstWheelDate;
  let lastWheelIndex;
  let wheelFormat;
  let selectedDateRow;

  function setTaskImportance(index) {
    taskImportance = Math.min(lastImportance, Math.max(0, index));
    importanceSlider.style.setProperty('--importance-position', `${100 * taskImportance / lastImportance}%`);
    const level = taskColors.length - taskImportance;
    importanceSlider.setAttribute('aria-valuenow', level);
    importanceSlider.setAttribute('aria-valuetext', translate('importanceLevel', level));
  }

  function moveImportanceThumb(event) {
    const { track } = importanceDrag;
    const position = (event.clientX - importanceDrag.offset - track.left) / track.width;
    importanceSlider.style.setProperty('--importance-position', `${100 * Math.max(0, Math.min(1, position))}%`);
    return Math.round(position * lastImportance);
  }

  importanceSlider.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || importanceDrag) return;
    const thumb = importanceThumb.getBoundingClientRect();
    importanceDrag = {
      id: event.pointerId,
      track: importanceScale.getBoundingClientRect(),
      offset: event.target === importanceThumb ? event.clientX - thumb.left - thumb.width / 2 : 0
    };
    importanceBounce?.cancel();
    importanceSlider.focus({ preventScroll: true });
    importanceSlider.dataset.dragging = '';
    importanceSlider.setPointerCapture(event.pointerId);
    moveImportanceThumb(event);
  });

  importanceSlider.addEventListener('pointermove', event => {
    if (event.pointerId === importanceDrag?.id) moveImportanceThumb(event);
  });

  function finishImportanceDrag(event) {
    if (event.pointerId !== importanceDrag?.id) return;
    const released = event.type === 'pointerup';
    const index = released ? moveImportanceThumb(event) : taskImportance;
    importanceDrag = undefined;
    delete importanceSlider.dataset.dragging;
    // Start the snap from the last position drawn under the pointer.
    importanceThumb.getBoundingClientRect();
    setTaskImportance(index);
    if (released && !reducedMotion.matches) {
      importanceBounce = importanceThumb.animate([
        { scale: 1.2, easing: 'cubic-bezier(.16, 1, .3, 1)' },
        { scale: .8, offset: .7, easing: 'ease-out' }, { scale: 1 }
      ], 300);
    }
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    importanceSlider.addEventListener(type, finishImportanceDrag);
  }

  importanceSlider.addEventListener('keydown', event => {
    const indexes = { ArrowLeft: taskImportance - 1, ArrowUp: taskImportance - 1,
      ArrowRight: taskImportance + 1, ArrowDown: taskImportance + 1, Home: lastImportance, End: 0 };
    if (!Object.hasOwn(indexes, event.key)) return;
    event.preventDefault();
    setTaskImportance(indexes[event.key]);
  });

  function formatTaskDate(date) {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date));
  }

  function setDraftDeadline(date) {
    taskDeadline = date;
    deadlineLabel.dateTime = date;
    deadlineLabel.textContent = date ? formatTaskDate(date) : '';
    deadlineLabel.hidden = !date;
    positionTaskComposer();
  }

  function appendWheelDates(through) {
    const rows = document.createDocumentFragment();
    const end = Math.min(through, lastWheelIndex);
    for (let index = dateWheel.childElementCount; index <= end; index++) {
      const date = new Date(firstWheelDate + index * dayMs);
      const row = document.createElement('time');
      row.dateTime = date.toISOString().slice(0, 10);
      row.textContent = index === 0 ? translate('dateToday', wheelFormat.format(date)) : wheelFormat.format(date);
      row.setAttribute('aria-hidden', 'true');
      rows.append(row);
    }
    dateWheel.append(rows);
  }

  function wheelDateIndex() {
    const rowHeight = dateWheel.firstElementChild.getBoundingClientRect().height;
    return Math.min(dateWheel.childElementCount - 1, Math.max(0, Math.round(dateWheel.scrollTop / rowHeight)));
  }

  function updateDateWheel() {
    if (!deadlinePicker.open) return;
    const index = wheelDateIndex();
    if (dateWheel.childElementCount - index <= 12) appendWheelDates(index + datePageSize);
    const row = dateWheel.children[index];
    if (row === selectedDateRow) return;
    selectedDateRow?.removeAttribute('data-selected');
    selectedDateRow = row;
    row.setAttribute('data-selected', '');
    dateWheel.setAttribute('aria-valuenow', index);
    dateWheel.setAttribute('aria-valuetext', row.textContent);
  }

  deadlineTrigger.addEventListener('click', () => {
    firstWheelDate = Date.parse(localDate(new Date()));
    lastWheelIndex = (Date.parse('9999-12-31') - firstWheelDate) / dayMs;
    wheelFormat = new Intl.DateTimeFormat(locale, {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC'
    });
    const index = taskDeadline ? Math.max(0, (Date.parse(taskDeadline) - firstWheelDate) / dayMs) : 0;
    dateWheel.replaceChildren();
    selectedDateRow = undefined;
    dateWheel.setAttribute('aria-valuemax', lastWheelIndex);
    appendWheelDates(index + datePageSize);
    clearDraftDeadline.hidden = !taskDeadline;
    deadlinePicker.showModal();
    dateWheel.scrollTop = index * dateWheel.firstElementChild.getBoundingClientRect().height;
    updateDateWheel();
  });

  dateWheel.addEventListener('scroll', updateDateWheel, { passive: true });
  dateWheel.addEventListener('keydown', event => {
    const current = wheelDateIndex();
    const indexes = { ArrowUp: current - 1, ArrowDown: current + 1, PageUp: current - 5, PageDown: current + 5, Home: 0 };
    if (!Object.hasOwn(indexes, event.key)) return;
    event.preventDefault();
    const index = Math.max(0, Math.min(lastWheelIndex, indexes[event.key]));
    if (index >= dateWheel.childElementCount) appendWheelDates(index + datePageSize);
    dateWheel.scrollTop = index * dateWheel.firstElementChild.getBoundingClientRect().height;
    updateDateWheel();
  });

  document.querySelector('#confirm-task-deadline').addEventListener('click', () => {
    setDraftDeadline(dateWheel.children[wheelDateIndex()].dateTime);
    deadlinePicker.close();
  });
  document.querySelector('#cancel-task-deadline').addEventListener('click', () => deadlinePicker.close());
  clearDraftDeadline.addEventListener('click', () => {
    setDraftDeadline('');
    deadlinePicker.close();
  });

  function positionTaskComposer() {
    const viewport = window.visualViewport;
    if (!taskComposer.open || composerExit) return;
    for (const dialog of [taskComposer, deadlinePicker]) {
      dialog.style.setProperty('--composer-viewport-height', `${viewport?.height ?? innerHeight}px`);
      dialog.style.setProperty('--composer-viewport-top', `${viewport?.offsetTop ?? 0}px`);
    }
    const anchor = composerClose.getBoundingClientRect();
    const panel = composerPosition.getBoundingClientRect();
    const x = anchor.left + anchor.width / 2;
    const y = anchor.top + anchor.height / 2;
    const dx = panel.right - 12 - x;
    const dy = panel.bottom - 12 - y;
    composerTether.style.setProperty('--tether-x', `${x}px`);
    composerTether.style.setProperty('--tether-y', `${y}px`);
    composerTether.style.setProperty('--tether-length', `${Math.hypot(dx, dy)}px`);
    composerTether.style.setProperty('--tether-angle', `${Math.atan2(dy, dx)}rad`);
    return { dx, dy, panel };
  }

  const composerTravelEase = 'cubic-bezier(.16, 1, .3, 1)';
  const composerSettleEase = 'cubic-bezier(.25, .65, .35, 1)';

  addTaskTrigger.addEventListener('click', event => {
    setTaskImportance(lastImportance);
    taskComposer.showModal();
    const { dx, dy, panel } = positionTaskComposer();
    if (!reducedMotion.matches) {
      composerEntrance = addTaskForm.animate([
        { transform: `translate(${-dx}px, ${-dy}px) scale(.1)`, opacity: .35, easing: composerTravelEase },
        { offset: .7, transform: `translate(${panel.width * .1 - 2.4}px, ${panel.height * .1 - 2.4}px) scale(1.2)`, easing: composerSettleEase },
        { transform: 'none', opacity: 1 }
      ], 420);
      tetherEntrance = composerTether.animate([
        { scale: '0 1', easing: composerTravelEase }, { offset: .7, scale: '1 1' }, { scale: '1 1' }
      ], 420);
    }
    if (event.detail === 0 || !matchMedia('(any-pointer: coarse)').matches) {
      addTaskForm.elements.title.focus({ preventScroll: true });
    }
  });

  function closeTaskComposer() {
    if (!taskComposer.open) return;
    if (deadlinePicker.open) deadlinePicker.close();
    composerEntrance?.cancel();
    tetherEntrance?.cancel();
    composerExit?.cancel();
    composerExit = undefined;
    const row = arrivingTaskId && checklistRoot.querySelector(`[data-row-task="${arrivingTaskId}"]`);
    row?.classList.remove('task-in-flight');
    row?.classList.add('task-arrived');
    arrivingTaskId = undefined;
    delete taskComposer.dataset.sending;
    addTaskForm.inert = false;
    addTaskForm.reset();
    addTaskForm.elements.title.setCustomValidity('');
    setTaskImportance(lastImportance);
    setDraftDeadline('');
    taskComposer.close();
    if (currentPage() === 'home') addTaskTrigger.focus({ preventScroll: true });
    refreshSavedState();
  }

  for (const button of [composerClose, composerCancel]) {
    button.addEventListener('click', () => { if (!composerExit) closeTaskComposer(); });
  }
  taskComposer.addEventListener('cancel', event => {
    event.preventDefault();
    if (!composerExit) closeTaskComposer();
  });
  let composerBackdropPressed = false;
  taskComposer.addEventListener('pointerdown', event => { composerBackdropPressed = event.target === taskComposer; });
  taskComposer.addEventListener('click', event => {
    if (event.target === taskComposer && composerBackdropPressed && !composerExit) closeTaskComposer();
  });

  window.addEventListener('resize', positionTaskComposer);
  window.visualViewport?.addEventListener('resize', positionTaskComposer);
  window.visualViewport?.addEventListener('scroll', positionTaskComposer);

  addTaskForm.addEventListener('submit', event => {
    event.preventDefault();
    if (composerExit) return;
    const title = requireTitle(addTaskForm.elements.title);
    if (!title) return;
    const task = makeTask(title, null, taskDeadline);
    task.taskPriority = taskColors[taskImportance];
    task.addedAt = Date.now();
    checklistTasks.push(task);
    saveState();
    const animate = !reducedMotion.matches;
    if (animate) arrivingTaskId = task.id;
    renderChecklist(animate ? undefined : task);
    const row = checklistRoot.querySelector(`[data-row-task="${task.id}"]`);
    row.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    status.textContent = translate('taskAdded', title);
    if (!animate) {
      closeTaskComposer();
      return;
    }

    const start = addTaskForm.getBoundingClientRect();
    composerEntrance?.cancel();
    tetherEntrance?.cancel();
    const target = row.getBoundingClientRect();
    const panel = composerPosition.getBoundingClientRect();
    const x = target.left + target.width / 2 - panel.left - panel.width / 2;
    const y = target.top + target.height / 2 - panel.top - panel.height / 2;
    const startX = start.left + start.width / 2 - panel.left - panel.width / 2;
    const startY = start.top + start.height / 2 - panel.top - panel.height / 2;
    taskComposer.dataset.sending = '';
    addTaskForm.inert = true;
    composerExit = addTaskForm.animate([
      { transform: `translate(${startX}px, ${startY}px) scale(${start.width / panel.width})`, easing: composerTravelEase },
      { offset: .7, transform: `translate(${x}px, ${y - 38}px) scale(.26)`, opacity: .88, easing: composerSettleEase },
      { transform: `translate(${x}px, ${y}px) scale(.035)`, opacity: 0 }
    ], { duration: 440, fill: 'forwards' });
    composerExit.finished.then(closeTaskComposer, () => {});
  });

  goalsRoot.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    const card = form.closest('.goal');
    const goal = goals.find(item => item.id === card.dataset.goal);
    if (form.matches('.add-step')) {
      const title = requireTitle(form.elements.title);
      if (!title) return;
      goal.steps.push(makeTask(title, goal.id, form.elements.deadline.value));
      saveState();
      renderSteps(goal, card);
      form.reset();
      form.elements.title.focus();
      status.textContent = translate('stepAdded', title);
    } else if (saveGoalFields(form, goal)) {
      saveState();
      renderGoal(goal, card);
      renderChecklist();
      card.querySelector('summary').focus();
    }
  });

  goalsRoot.addEventListener('click', event => {
    const button = event.target.closest('button[data-plan]');
    if (!button) return;
    const goal = goals.find(item => item.id === button.closest('.goal').dataset.goal);
    const task = goal.steps.find(step => step.id === button.dataset.plan);
    const index = checklistTasks.indexOf(task);
    if (index >= 0) {
      removeFromChecklist(task, index);
      button.closest('li').querySelector('input').focus();
      return;
    }
    if (task.done) return;
    clearUndo(task);
    task.addedAt = Date.now();
    checklistTasks.push(task);
    saveState();
    syncPlanButton(task);
    button.closest('li').querySelector('input').focus();
    renderChecklist();
    status.textContent = translate('linkedTaskAdded', task.title);
  });

  homeView.addEventListener('change', event => {
    const select = event.target;
    if (!select.matches('[data-task-priority]')) return;
    const task = checklistTasks.find(item => item.id === select.dataset.taskPriority);
    if (!task || !taskColors.includes(select.value)) return;
    task.taskPriority = select.value;
    saveState();
    renderChecklist();
  });

  document.addEventListener('change', event => {
    const checkbox = event.target;
    if (!checkbox.matches('input[data-task]')) return;
    const id = checkbox.dataset.task;
    const linked = checklistTasks.find(item => item.id === id);
    const task = linked ?? goals.flatMap(goal => goal.steps).find(item => item.id === id);
    if (!task) return;
    if (linked && isTaskArchived(task)) {
      if (homeView.contains(checkbox)) {
        refreshDueArchive();
        return;
      }
      // Changing the goal subtask must not undo archiving its linked task.
      task.checklistArchived = true;
    }
    setTaskDone(task, checkbox.checked);
    saveState();
    const goalCheckbox = goalsRoot.querySelector(`input[data-task="${id}"]`);
    if (goalCheckbox) goalCheckbox.checked = task.done;
    syncPlanButton(task);
    renderChecklist(homeView.contains(checkbox) ? task : undefined);
  });

  function renderCountdowns(root = document) {
    const today = Date.parse(localDate(new Date()));
    const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
    root.querySelectorAll('.countdown').forEach(label => {
      const [year, month, day] = label.dateTime.split('-').map(Number);
      const deadline = new Date(0);
      deadline.setUTCFullYear(year, month - 1, day);
      const days = Math.round((deadline - today) / 86_400_000);
      label.textContent = Number.isFinite(days) ? countdown(days) : label.dateTime;
      label.title = Number.isFinite(days) ? dateFormat.format(deadline) : label.dateTime;
      const task = label.closest('.task');
      label.toggleAttribute('data-due', task ? days < 0 : days <= 0);
      if (task && Number.isFinite(days)) {
        task.style.setProperty('--deadline-progress', `${taskDeadlineProgress(days)}%`);
        task.dataset.deadlinePhase = days > 3 ? 'later' : days > 1 ? 'upcoming'
          : days > 0 ? 'soon' : days === 0 ? 'today' : 'overdue';
      }
    });
  }

  function renderLanguage() {
    document.documentElement.lang = locale;
    languagePicker.value = locale;
    renderPageTitle();
    localize();
    setTaskImportance(taskImportance);
    setDraftDeadline(taskDeadline);
    const history = release.history ?? [];
    document.querySelector('#current-version').textContent = history.length
      ? translate('currentVersion', history[0].version) : translate('releaseHistoryUnavailable');
    document.querySelector('#release-history').innerHTML = history.map(({ version, notes }) =>
      `<li><strong>${escapeText(version)}</strong><p>${escapeText(notes[locale])}</p></li>`).join('');
    document.querySelectorAll('input[name="title"]').forEach(input => {
      if (input.validity.customError) input.setCustomValidity(translate('requireTitle'));
    });
    document.querySelectorAll('[data-idea-error]').forEach(input => {
      input.setCustomValidity(translate(input.dataset.ideaError));
    });
    renderCountdowns();
  }

  function checkDates() {
    refreshDueArchive();
    renderCountdowns();
    const now = new Date();
    if (!statisticsView.hidden && statisticsDate !== localDate(now)) renderStatistics(now);
  }

  globalThis.setupTodoInstallPrompt(window, translate);

  addGoalForm.innerHTML = goalFields();
  document.querySelector('#add-idea-colors').innerHTML = priorityChoices();
  renderLanguage();
  goals.filter(goal => !goal.archived).forEach(appendGoal);
  renderChecklist();
  renderView();
  if (storageReadFailed) showStorageNotice('storageReadError');
  if (needsInitialSave) flushSavings();
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) requestStorageRefresh();
  });
  document.addEventListener('focusout', () => {
    if (refreshPending) queueMicrotask(refreshSavedState);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    checkDates();
    requestStorageRefresh();
  });
  window.addEventListener('focus', () => {
    checkDates();
    requestStorageRefresh();
  });
  setInterval(checkDates, 60_000);
  window.addEventListener('hashchange', () => {
    closeTaskComposer();
    if (deleteDialog.open) deleteDialog.close();
    if (editTaskDialog.open) editTaskDialog.close();
    if (editIdeaDialog.open) editIdeaDialog.close();
    renderView(true);
  });

  async function prepareReload() {
    const draftFields = document.querySelectorAll('#task-title, #idea-title, #idea-text, #idea-photo, .add-step input, .goal-form input, .goal-form select');
    const hasDraft = [...draftFields].some(field => field.matches('select')
      ? !field.selectedOptions[0]?.defaultSelected : field.value !== field.defaultValue || field.validity.badInput);
    const hasTaskDraft = taskComposer.open && !composerExit && (taskDeadline || taskImportance !== lastImportance || deadlinePicker.open);
    const { ideaTitle, ideaText, ideaPhoto } = editIdeaForm.elements;
    const hasIdeaEdit = editIdeaDialog.open && editingIdea && (ideaTitle.value !== (editingIdea.title ?? '') ||
      ideaText.value !== editingIdea.text || ideaPhoto.files.length || getIdeaPhoto(editIdeaForm) !== editingIdea.photo);
    const hasTaskEdit = editTaskDialog.open && editingTask && (editTaskInput.value !== editingTask.title ||
      editTaskDeadline.value !== (editingTask.deadline ?? '') || editTaskDeadline.validity.badInput);
    if (hasDraft || hasTaskDraft || hasTaskEdit || getIdeaPhoto(addIdeaForm) || hasIdeaEdit) return 'updateDraft';
    if (importing || ((needsInitialSave || pendingSnapshot !== baseline || saveInProgress) && !await flushSavings())) {
      return 'updateSaveFailed';
    }
  }

  const serviceWorker = webPage && window.isSecureContext ? navigator.serviceWorker : undefined;
  const registration = serviceWorker?.register('./service-worker.js', { updateViaCache: 'none' }).catch(error => {
    console.warn('Offline setup failed', error);
  });
  globalThis.setupTodoUpdates({ build: release.build, registration, serviceWorker, translate, prepareReload });
})();
