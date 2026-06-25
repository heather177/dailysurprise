const stateForm = document.querySelector("#stateForm");
const taskCard = document.querySelector("#taskCard");
const feedbackForm = document.querySelector("#feedbackForm");
const emptyFeedback = document.querySelector("#emptyFeedback");
const executeCard = document.querySelector("#executeCard");
const summaryCard = document.querySelector("#summaryCard");
const steps = [...document.querySelectorAll("#steps li")];
const loopCount = document.querySelector("#loopCount");
const historyCount = document.querySelector("#historyCount");
const historyList = document.querySelector("#historyList");

const taskTitle = document.querySelector("#taskTitle");
const taskReason = document.querySelector("#taskReason");
const taskTime = document.querySelector("#taskTime");
const taskHint = document.querySelector("#taskHint");
const taskBox = document.querySelector("#taskBox");
const taskActions = document.querySelector("#taskActions");
const understandingActions = document.querySelector("#understandingActions");
const analysisTitle = document.querySelector("#analysisTitle");
const energyPill = document.querySelector("#energyPill");
const executeTitle = document.querySelector("#executeTitle");
const progressBar = document.querySelector("#progressBar");
const summaryTitle = document.querySelector("#summaryTitle");
const summaryText = document.querySelector("#summaryText");

const refreshTask = document.querySelector("#refreshTask");
const tinyTask = document.querySelector("#tinyTask");
const rewriteAnalysis = document.querySelector("#rewriteAnalysis");
const confirmAnalysis = document.querySelector("#confirmAnalysis");
const startTask = document.querySelector("#startTask");
const finishAction = document.querySelector("#finishAction");
const partialAction = document.querySelector("#partialAction");
const skipAction = document.querySelector("#skipAction");
const nextLoop = document.querySelector("#nextLoop");
const resetButton = document.querySelector("#resetButton");
const taskChecks = [...document.querySelectorAll(".task-check")];

// 时间线相关元素
const timelineToggle = document.querySelector("#timelineToggle");
const timelineModal = document.querySelector("#timelineModal");
const timelineClose = document.querySelector("#timelineClose");
const timelineList = document.querySelector("#timelineList");
const exportData = document.querySelector("#exportData");
const clearData = document.querySelector("#clearData");
const filterButtons = [...document.querySelectorAll(".filter-button")];

let currentInput = null;
let currentTask = null;
let completionState = "completed";
let loops = 0;
let history = [];
let sessionState = null; // 保存当前会话状态

const taskBank = [
  {
    mood: ["无聊", "需要一点新鲜感", "平静"],
    place: ["室内", "家里", "办公区"],
    title: "找一个被你忽略的小物件，给它拍一张像海报的照片",
    reason: "你现在不需要完成大事，只需要把注意力从自动滑动里拉回来。观察一个熟悉物件，会让今天多一个被看见的细节。",
    hint: "试试换一个角度、靠近一点、只拍局部。"
  },
  {
    mood: ["有点累", "焦躁"],
    place: ["室内", "家里", "办公区"],
    title: "把桌面上 3 个东西放回它们该在的位置",
    reason: "当精力低的时候，微小秩序比宏大计划更有用。这个任务不要求你振作，只帮你恢复一点可控感。",
    hint: "只收 3 个，收完就停。"
  },
  {
    mood: ["想走走", "无聊", "需要一点新鲜感"],
    place: ["户外", "通勤路上"],
    title: "找一个今天路上出现的圆形",
    reason: "这是一个轻量观察任务。它会让通勤或散步从背景变成一次小型寻宝。",
    hint: "招牌、车轮、杯盖、路灯都算。"
  },
  {
    mood: ["焦躁", "有点累"],
    place: ["通勤路上", "户外", "室内"],
    title: "停 30 秒，记录你现在听到的 3 种声音",
    reason: "焦躁时，大脑会往前冲。短暂停下听声音，可以把注意力重新放回当下，而不会增加负担。",
    hint: "不用判断声音好不好听，只写下它们。"
  },
  {
    mood: ["平静", "需要一点新鲜感", "无聊"],
    place: ["家里", "室内"],
    title: "给未来的自己留一句便签",
    reason: "你现在有一点空间，可以把它变成明天会撞见的小彩蛋。这个动作很小，但会制造一次温柔的回声。",
    hint: "写在纸上、手机备忘录或聊天置顶都可以。"
  },
  {
    mood: ["有点累", "平静"],
    place: ["办公区", "室内"],
    title: "给一个文件、照片或笔记改一个更容易找到的名字",
    reason: "这是一种不费力的维护动作。它不会消耗太多能量，但会让未来的你少一次迷路。",
    hint: "只改一个，名字要让三天后的你看得懂。"
  }
];

const analysisVariants = [
  "你现在不是需要一个大计划，而是需要一个足够小、不会压垮你的入口。",
  "你的状态更像是卡在启动前，适合用一个现实里的小动作把注意力牵回来。",
  "今天先不追求效率，先给自己一个能被完成、能被记录的轻任务。",
  "你已经提供了足够多的线索：此刻最适合的是低负担、可观察、能马上开始的行动。"
];

function setStep(activeStep) {
  steps.forEach((step) => {
    const number = Number(step.dataset.step);
    step.classList.toggle("active", number === activeStep);
    step.classList.toggle("done", number < activeStep);
  });
}

function getFormData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function scoreTask(task, input) {
  let score = 0;
  if (task.mood.includes(input.mood)) score += 2;
  if (task.place.includes(input.place)) score += 2;
  if (input.duration === "5 分钟" && task.title.length < 24) score += 1;
  return score;
}

function createTask(input, offset = 0) {
  const ranked = [...taskBank].sort((a, b) => scoreTask(b, input) - scoreTask(a, input));
  const task = ranked[offset % ranked.length];
  const energy = input.mood === "焦躁" || input.mood === "有点累" ? "低能量友好" : "轻任务";

  return {
    ...task,
    energy,
    time: input.duration,
    analysis: `你在${input.place}，状态是“${input.mood}”。适合给自己一个不需要准备、不追求成果的小动作。`
  };
}

function renderTask(task, showTask = false) {
  analysisTitle.textContent = task.analysis;
  energyPill.textContent = task.energy;
  taskTitle.textContent = task.title;
  taskReason.textContent = task.reason;
  taskTime.textContent = `预计 ${task.time}`;
  taskHint.textContent = task.hint;
  taskCard.classList.remove("hidden");
  taskBox.classList.toggle("hidden", !showTask);
  taskActions.classList.toggle("hidden", !showTask);
  understandingActions.classList.toggle("hidden", showTask);
  executeCard.classList.add("hidden");
  summaryCard.classList.add("hidden");
  setStep(2);
}

function revealTask() {
  taskBox.classList.remove("hidden");
  taskActions.classList.remove("hidden");
  understandingActions.classList.add("hidden");
}

function unlockFeedback() {
  emptyFeedback.classList.add("hidden");
  executeCard.classList.remove("hidden");
  feedbackForm.classList.add("hidden");
  executeTitle.textContent = currentTask.title;
  taskChecks.forEach((check) => {
    check.checked = false;
  });
  updateProgress();
  setStep(3);
}

function showFeedbackForm(state = "completed") {
  completionState = state;
  executeCard.classList.add("hidden");
  feedbackForm.classList.remove("hidden");
  const resultBox = feedbackForm.elements.result;
  if (state === "partial") {
    resultBox.placeholder = "我做了一半，停在……";
  } else if (state === "skipped") {
    resultBox.placeholder = "我今天先跳过，因为……";
  } else {
    resultBox.placeholder = "我看见/做了/想到……";
  }
  setStep(4);
}

function updateProgress() {
  const completed = taskChecks.filter((check) => check.checked).length;
  progressBar.style.width = `${(completed / taskChecks.length) * 100}%`;
}

function addHistory(entry) {
  // 添加时间戳和完整信息
  const timestamp = new Date().toISOString();
  const enrichedEntry = {
    ...entry,
    timestamp,
    id: Date.now(), // 唯一ID
    date: new Date(timestamp).toLocaleDateString('zh-CN'),
    time: new Date(timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    input: currentInput // 保存用户输入的状态
  };

  // 保存所有历史记录，不再限制为5条
  history = [enrichedEntry, ...history];

  // 保存到 localStorage
  try {
    localStorage.setItem("eggHistory", JSON.stringify(history));
    localStorage.setItem("eggLoops", String(loops));
  } catch (e) {
    console.error('保存历史记录失败:', e);
  }

  renderHistory();
  historyCount.textContent = `${history.length} 条`;
}

function renderHistory() {
  historyList.replaceChildren();

  // 最多显示最近的20条记录
  const recentHistory = history.slice(0, 20);

  recentHistory.forEach((item) => {
    const row = document.createElement("li");

    // 时间戳容器
    const timeDiv = document.createElement("div");
    timeDiv.className = "history-time";
    timeDiv.textContent = item.date && item.time ? `${item.date} ${item.time}` : '';

    // 任务标题
    const title = document.createElement("strong");
    title.className = "history-task";
    title.textContent = item.task;

    // 结果文本
    const resultDiv = document.createElement("div");
    resultDiv.className = "history-result";
    resultDiv.textContent = item.result;

    // 状态标签
    const stateTag = document.createElement("span");
    stateTag.className = "history-state-tag";
    if (item.state === 'completed') {
      stateTag.textContent = '已完成';
      stateTag.style.background = 'rgba(79, 154, 101, 0.14)';
      stateTag.style.color = '#4f9a65';
    } else if (item.state === 'partial') {
      stateTag.textContent = '做了一半';
      stateTag.style.background = 'rgba(245, 188, 53, 0.14)';
      stateTag.style.color = '#9b6a00';
    } else {
      stateTag.textContent = '已跳过';
      stateTag.style.background = 'rgba(107, 111, 118, 0.14)';
      stateTag.style.color = '#6b6f76';
    }

    row.appendChild(timeDiv);
    row.appendChild(title);
    row.appendChild(resultDiv);
    row.appendChild(stateTag);

    historyList.append(row);
  });

  // 如果历史记录超过20条，显示提示
  if (history.length > 20) {
    const moreItem = document.createElement("li");
    moreItem.className = "history-more";
    moreItem.textContent = `还有 ${history.length - 20} 条更早的记录...`;
    moreItem.style.textAlign = "center";
    moreItem.style.color = "var(--muted)";
    moreItem.style.fontStyle = "italic";
    historyList.append(moreItem);
  }
}

function restoreHistory() {
  try {
    history = JSON.parse(localStorage.getItem("eggHistory") || "[]");
    loops = Number(localStorage.getItem("eggLoops") || "0");
    sessionState = JSON.parse(localStorage.getItem("eggSession") || "null");
  } catch (e) {
    console.error('恢复历史记录失败:', e);
    history = [];
    loops = 0;
    sessionState = null;
  }

  loopCount.textContent = loops;
  renderHistory();
  historyCount.textContent = `${history.length} 条`;

  // 恢复会话状态
  if (sessionState && sessionState.currentTask && sessionState.step >= 2) {
    showSessionRecoveryDialog();
  }
}

// 显示会话恢复对话框
function showSessionRecoveryDialog() {
  const shouldRecover = confirm(`检测到上次未完成的任务：\n\n"${sessionState.currentTask.title}"\n\n是否恢复上次进度？`);

  if (shouldRecover) {
    recoverSession();
  } else {
    // 用户选择不恢复，清除会话状态
    clearSessionState();
  }
}

// 恢复会话
function recoverSession() {
  if (!sessionState) return;

  currentInput = sessionState.currentInput;
  currentTask = sessionState.currentTask;
  completionState = sessionState.completionState || "completed";

  // 恢复到相应步骤
  if (sessionState.step === 2) {
    // 显示任务卡片
    renderTask(currentTask, true);
  } else if (sessionState.step === 3) {
    // 执行阶段
    renderTask(currentTask, true);
    unlockFeedback();
  } else if (sessionState.step === 4) {
    // 反馈阶段
    renderTask(currentTask, true);
    unlockFeedback();
    showFeedbackForm(completionState);
  }
}

// 保存会话状态
function saveSessionState(step) {
  if (!currentTask) return;

  sessionState = {
    currentInput,
    currentTask,
    completionState,
    step,
    timestamp: new Date().toISOString()
  };

  try {
    localStorage.setItem("eggSession", JSON.stringify(sessionState));
  } catch (e) {
    console.error('保存会话状态失败:', e);
  }
}

// 清除会话状态
function clearSessionState() {
  sessionState = null;
  localStorage.removeItem("eggSession");
}

// 时间线功能
let currentFilter = 'all';

function openTimelineModal() {
  timelineModal.classList.remove("hidden");
  renderTimeline();
  updateStats();
}

function closeTimelineModal() {
  timelineModal.classList.add("hidden");
}

function renderTimeline() {
  timelineList.innerHTML = '';

  let filteredHistory = history;

  // 应用过滤器
  if (currentFilter !== 'all') {
    filteredHistory = history.filter(item => item.state === currentFilter);
  }

  if (filteredHistory.length === 0) {
    timelineList.innerHTML = '<p class="timeline-empty">还没有记录</p>';
    return;
  }

  // 按日期分组
  const groupedByDate = {};
  filteredHistory.forEach(item => {
    const dateKey = item.date || '未知日期';
    if (!groupedByDate[dateKey]) {
      groupedByDate[dateKey] = [];
    }
    groupedByDate[dateKey].push(item);
  });

  // 渲染分组的时间线
  Object.keys(groupedByDate).reverse().forEach(date => {
    const dateSection = document.createElement("div");
    dateSection.className = "timeline-date-section";

    const dateHeader = document.createElement("div");
    dateHeader.className = "timeline-date-header";
    dateHeader.textContent = date;
    dateSection.appendChild(dateHeader);

    groupedByDate[date].forEach(item => {
      const entry = createTimelineEntry(item);
      dateSection.appendChild(entry);
    });

    timelineList.appendChild(dateSection);
  });
}

function createTimelineEntry(item) {
  const entry = document.createElement("div");
  entry.className = "timeline-entry";

  // 时间线节点
  const dot = document.createElement("div");
  dot.className = `timeline-dot timeline-dot-${item.state}`;

  // 内容
  const content = document.createElement("div");
  content.className = "timeline-content";

  // 时间
  const time = document.createElement("div");
  time.className = "timeline-time";
  time.textContent = item.time || '';
  content.appendChild(time);

  // 任务
  const task = document.createElement("div");
  task.className = "timeline-task";
  task.textContent = item.task;
  content.appendChild(task);

  // 结果
  if (item.result) {
    const result = document.createElement("div");
    result.className = "timeline-result";
    result.textContent = item.result;
    content.appendChild(result);
  }

  // 状态标签
  const stateTag = document.createElement("span");
  stateTag.className = `timeline-tag timeline-tag-${item.state}`;
  stateTag.textContent = getStateLabel(item.state);
  content.appendChild(stateTag);

  // 用户输入信息
  if (item.input) {
    const inputInfo = document.createElement("div");
    inputInfo.className = "timeline-input";
    inputInfo.innerHTML = `<small>地点：${item.input.place || '未知'} | 心情：${item.input.mood || '未知'} | 时长：${item.input.duration || '未知'}</small>`;
    content.appendChild(inputInfo);
  }

  entry.appendChild(dot);
  entry.appendChild(content);

  return entry;
}

function getStateLabel(state) {
  switch (state) {
    case 'completed': return '已完成';
    case 'partial': return '做了一半';
    case 'skipped': return '已跳过';
    default: return '未知';
  }
}

function updateStats() {
  const statTotal = document.querySelector("#statTotal");
  const statCompleted = document.querySelector("#statCompleted");
  const statRate = document.querySelector("#statRate");

  if (!statTotal || !statCompleted || !statRate) return;

  const total = history.length;
  const completed = history.filter(item => item.state === 'completed').length;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

  statTotal.textContent = total;
  statCompleted.textContent = completed;
  statRate.textContent = `${rate}%`;
}

function exportTimelineData() {
  const data = {
    exportDate: new Date().toISOString(),
    totalLoops: loops,
    history: history
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `彩蛋记录_${new Date().toLocaleDateString('zh-CN')}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

// 时间线事件监听器
if (timelineToggle) {
  timelineToggle.addEventListener("click", openTimelineModal);
}

if (timelineClose) {
  timelineClose.addEventListener("click", closeTimelineModal);
}

if (timelineModal) {
  timelineModal.addEventListener("click", (e) => {
    if (e.target === timelineModal) {
      closeTimelineModal();
    }
  });
}

if (exportData) {
  exportData.addEventListener("click", exportTimelineData);
}

if (clearData) {
  clearData.addEventListener("click", () => {
    if (confirm("确定要清空所有历史记录吗？此操作无法撤销。")) {
      history = [];
      loops = 0;
      localStorage.removeItem("eggHistory");
      localStorage.removeItem("eggLoops");
      loopCount.textContent = "0";
      historyCount.textContent = "0 条";
      historyList.innerHTML = "";
      renderTimeline();
      updateStats();
    }
  });
}

// 过滤器事件
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTimeline();
  });
});

stateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  currentInput = getFormData(stateForm);
  currentTask = createTask(currentInput);
  renderTask(currentTask, false);
  saveSessionState(2); // 保存会话状态
});

refreshTask.addEventListener("click", () => {
  if (!currentInput) return;
  const currentIndex = taskBank.findIndex((task) => task.title === currentTask.title);
  currentTask = createTask(currentInput, currentIndex + 1);
  renderTask(currentTask, true);
  saveSessionState(2); // 保存会话状态
});

tinyTask.addEventListener("click", () => {
  if (!currentTask) return;
  currentTask = {
    ...currentTask,
    title: `3 分钟版：${currentTask.title}`,
    reason: "把任务压到最小，不追求完成感，只追求启动一下。你只需要做一点点，让今天从自动模式里醒来。",
    time: "3 分钟",
    hint: "做到能停下来的程度就好。"
  };
  renderTask(currentTask, true);
  saveSessionState(2); // 保存会话状态
});

rewriteAnalysis.addEventListener("click", () => {
  if (!currentTask) return;
  const currentText = analysisTitle.textContent;
  const nextText = analysisVariants.find((text) => text !== currentText) || analysisVariants[0];
  currentTask = {
    ...currentTask,
    analysis: nextText
  };
  analysisTitle.textContent = currentTask.analysis;
});

confirmAnalysis.addEventListener("click", () => {
  revealTask();
});

startTask.addEventListener("click", () => {
  unlockFeedback();
  saveSessionState(3); // 保存会话状态
});

taskChecks.forEach((check) => {
  check.addEventListener("change", updateProgress);
});

finishAction.addEventListener("click", () => {
  taskChecks.forEach((check) => {
    check.checked = true;
  });
  updateProgress();
  showFeedbackForm("completed");
  saveSessionState(4); // 保存会话状态
});

partialAction.addEventListener("click", () => {
  showFeedbackForm("partial");
  saveSessionState(4); // 保存会话状态
});

skipAction.addEventListener("click", () => {
  showFeedbackForm("skipped");
  saveSessionState(4); // 保存会话状态
});

feedbackForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const feedback = getFormData(feedbackForm);
  const fallback = completionState === "skipped"
    ? "我今天先跳过了，但知道自己卡在哪里。"
    : completionState === "partial"
      ? "我做了一半，也算启动了一次。"
      : "我完成了这个小行动。";
  const result = feedback.result.trim() || fallback;
  if (completionState !== "skipped") {
    loops += 1;
  }
  loopCount.textContent = loops;

  if (completionState === "skipped") {
    summaryTitle.textContent = "跳过也可以是一条有效反馈";
    summaryText.textContent = `你今天没有强迫自己完成"${currentTask.title}"，而是留下了："${result}"。这不是失败，它帮系统理解：什么任务在此刻仍然太重。`;
  } else if (completionState === "partial") {
    summaryTitle.textContent = "做了一半，说明你已经启动了";
    summaryText.textContent = `你尝试了"${currentTask.title}"，并留下了："${result}"。${feedback.feeling}也算反馈，下一次可以把任务再拆小一点。`;
  } else {
    summaryTitle.textContent = "这就是今天被你捡起来的一小块注意力";
    summaryText.textContent = `你完成了"${currentTask.title}"，并留下了："${result}"。${feedback.feeling}不是小事，它说明你已经从输入状态走到了行动，再把感受带回来了。`;
  }
  summaryCard.classList.remove("hidden");
  executeCard.classList.add("hidden");
  feedbackForm.reset();
  feedbackForm.classList.add("hidden");
  addHistory({ task: currentTask.title, result, state: completionState });
  setStep(5);
  clearSessionState(); // 完成循环后清除会话状态
});

nextLoop.addEventListener("click", () => {
  taskCard.classList.add("hidden");
  taskBox.classList.add("hidden");
  taskActions.classList.add("hidden");
  understandingActions.classList.remove("hidden");
  executeCard.classList.add("hidden");
  summaryCard.classList.add("hidden");
  emptyFeedback.classList.remove("hidden");
  setStep(1);
  stateForm.querySelector("textarea").focus();
  clearSessionState(); // 开始新循环时清除会话状态
});

resetButton.addEventListener("click", () => {
  if (confirm("确定要重置所有数据吗？这将清除所有历史记录和循环次数。")) {
    currentInput = null;
    currentTask = null;
    loops = 0;
    history = [];
    stateForm.reset();
    feedbackForm.reset();
    taskCard.classList.add("hidden");
    taskBox.classList.add("hidden");
    taskActions.classList.add("hidden");
    understandingActions.classList.remove("hidden");
    executeCard.classList.add("hidden");
    feedbackForm.classList.add("hidden");
    summaryCard.classList.add("hidden");
    emptyFeedback.classList.remove("hidden");
    loopCount.textContent = "0";
    historyCount.textContent = "0 条";
    historyList.innerHTML = "";
    localStorage.removeItem("eggHistory");
    localStorage.removeItem("eggLoops");
    localStorage.removeItem("eggSession");
    setStep(1);
  }
});

restoreHistory();
