/* Student Academic Planner - simplified script.
   Each page runs only the setup function whose elements exist on that page. */

/* ---------- Helpers ---------- */

// Make an element with an optional class and text
function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) { node.className = className; }
  if (text) { node.textContent = text; }
  return node;
}

// Read a saved list from the browser (or use the default)
function loadList(key, fallback) {
  var saved = localStorage.getItem(key);
  if (saved) { return JSON.parse(saved); }
  return fallback;
}

// Save a list in the browser
function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

// "2026-12-03" -> "3 Dec 2026"
function formatDate(iso) {
  var p = iso.split("-");
  var d = new Date(p[0], p[1] - 1, p[2]);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Today as "YYYY-MM-DD"
function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

/* ---------- Grade scale ---------- */
var GRADE_SCALE = [
  { min: 90, letter: "A", points: 4.0 },
  { min: 85, letter: "A-", points: 3.7 },
  { min: 80, letter: "B+", points: 3.3 },
  { min: 75, letter: "B", points: 3.0 },
  { min: 70, letter: "B-", points: 2.7 },
  { min: 65, letter: "C+", points: 2.3 },
  { min: 60, letter: "C", points: 2.0 },
  { min: 55, letter: "C-", points: 1.7 },
  { min: 50, letter: "D", points: 1.0 }
];

function getGrade(percent) {
  for (var i = 0; i < GRADE_SCALE.length; i++) {
    if (percent >= GRADE_SCALE[i].min) { return GRADE_SCALE[i]; }
  }
  return { letter: "F", points: 0 };
}

function getStanding(gpa) {
  if (gpa >= 3.5) { return "Dean's list range. Keep your current study routine."; }
  if (gpa >= 3.0) { return "Good standing. A little extra revision could lift this further."; }
  if (gpa >= 2.0) { return "Satisfactory, but close to the minimum most programs require. Talk to your advisor."; }
  return "Below 2.0, which usually means academic probation. Talk to your advisor soon.";
}

/* ---------- Data ---------- */
var MATERIALS = [
  { title: "Integration Techniques Summary", subject: "Calculus II", type: "Lecture Notes", text: "Substitution, integration by parts and partial fractions, with one worked example each." },
  { title: "Series Convergence Practice Set", subject: "Calculus II", type: "Practice Sets", text: "Twenty problems on ratio, root and comparison tests. Answers at the end." },
  { title: "Calculus Formula Sheet", subject: "Calculus II", type: "Reference Guides", text: "Derivative and integral tables plus common Taylor series on a single page." },
  { title: "Reaction Mechanisms Notes", subject: "Organic Chemistry", type: "Lecture Notes", text: "SN1, SN2, E1 and E2 compared, with the conditions that favour each." },
  { title: "Functional Groups Flashcard Guide", subject: "Organic Chemistry", type: "Reference Guides", text: "Structures, naming rules and typical reactions for each major functional group." },
  { title: "Stereochemistry Problem Set", subject: "Organic Chemistry", type: "Practice Sets", text: "R/S assignment and Fischer projection questions, similar to past midterms." },
  { title: "Supply and Demand Lecture Notes", subject: "Microeconomics", type: "Lecture Notes", text: "Equilibrium, shifts versus movements along a curve, and elasticity basics." },
  { title: "Market Structures Comparison", subject: "Microeconomics", type: "Reference Guides", text: "A table comparing perfect competition, monopoly and oligopoly." },
  { title: "Elasticity Practice Questions", subject: "Microeconomics", type: "Practice Sets", text: "Price and income elasticity calculations with short interpretation questions." },
  { title: "Big-O Cheat Sheet", subject: "Data Structures", type: "Reference Guides", text: "Time and space complexity for arrays, linked lists, trees, heaps and hash tables." },
  { title: "Binary Tree Traversal Notes", subject: "Data Structures", type: "Lecture Notes", text: "In-order, pre-order, post-order and level-order traversals with trace tables." },
  { title: "Linked List Coding Exercises", subject: "Data Structures", type: "Practice Sets", text: "Reverse, merge and detect-cycle exercises to attempt before the lab." },
  { title: "Essay Structure Guide", subject: "English Composition", type: "Reference Guides", text: "Thesis statements, paragraph structure and a checklist to use before you submit." },
  { title: "Citation Style Quick Reference", subject: "English Composition", type: "Reference Guides", text: "APA examples for books, journal articles and websites." }
];

var SCHEMES = [
  { name: "Calculus II", credits: 4, parts: [["Quizzes", 15], ["Assignments", 15], ["Midterm", 30], ["Final exam", 40]],
    tips: ["The final is worth the most, so keep revising after the midterm.", "Quizzes are short. Check signs and limits."] },
  { name: "Organic Chemistry", credits: 4, parts: [["Lab reports", 20], ["Quizzes", 10], ["Midterm", 30], ["Final exam", 40]],
    tips: ["Lab reports are a reliable 20%. Submit them on time.", "Practise mechanisms on paper every week."] },
  { name: "Microeconomics", credits: 3, parts: [["Assignments", 20], ["Midterm", 30], ["Final exam", 50]],
    tips: ["Half the grade is the final, so practise graphs weekly.", "Assignments are the easiest place to build a buffer."] },
  { name: "Data Structures", credits: 3, parts: [["Lab work", 25], ["Project", 20], ["Midterm", 25], ["Final exam", 30]],
    tips: ["Start the project early. Debugging takes time.", "Write code by hand when practising for exams."] },
  { name: "English Composition", credits: 2, parts: [["Essays", 50], ["Participation", 10], ["Final portfolio", 40]],
    tips: ["Essays carry half the grade, so use the drafting feedback.", "Participation is a small but nearly guaranteed 10%."] }
];

var DEFAULT_TASKS = [
  { id: 1, title: "Problem Set 8: Series and Convergence", type: "Assignment", course: "Calculus II", date: "2026-12-03", priority: "High", done: false },
  { id: 2, title: "Esterification lab report", type: "Lab submission", course: "Organic Chemistry", date: "2026-12-04", priority: "Medium", done: false },
  { id: 3, title: "Chapter 7 quiz", type: "Quiz", course: "Microeconomics", date: "2026-12-07", priority: "Medium", done: false },
  { id: 4, title: "Binary tree project: milestone 2", type: "Project milestone", course: "Data Structures", date: "2026-12-10", priority: "High", done: false },
  { id: 5, title: "Essay 3 draft", type: "Assignment", course: "English Composition", date: "2026-11-20", priority: "Low", done: true }
];

var tasks = loadList("planner_tasks", DEFAULT_TASKS);

// Used to sort tasks by due date (earliest first)
function byDate(a, b) {
  if (a.date < b.date) { return -1; }
  if (a.date > b.date) { return 1; }
  return 0;
}

/* ---------- Menu button (all pages) ---------- */
function setupNav() {
  var toggle = document.getElementById("nav-toggle");
  var menu = document.getElementById("nav-menu");
  toggle.addEventListener("click", function () {
    menu.classList.toggle("open");
  });
}

/* ---------- Home page ---------- */
function setupHome() {
  var pendingBox = document.getElementById("stat-pending");
  if (!pendingBox) { return; }

  var pending = [];
  for (var i = 0; i < tasks.length; i++) {
    if (!tasks[i].done) { pending.push(tasks[i]); }
  }
  pending.sort(byDate);

  pendingBox.textContent = pending.length;
  document.getElementById("stat-blocks").textContent = loadList("planner_blocks", []).length;
  document.getElementById("stat-materials").textContent = MATERIALS.length;

  var list = document.getElementById("next-due");
  if (pending.length === 0) {
    list.appendChild(el("li", "muted", "Nothing pending. Add work on the Activities page."));
    return;
  }
  for (var j = 0; j < pending.length && j < 3; j++) {
    var li = el("li");
    li.appendChild(el("strong", "", pending[j].title));
    li.appendChild(el("div", "small muted", pending[j].course + ", due " + formatDate(pending[j].date)));
    list.appendChild(li);
  }
}

/* ---------- Materials page: search and filter ---------- */
function setupMaterials() {
  var grid = document.getElementById("materials-grid");
  if (!grid) { return; }
  var search = document.getElementById("search");
  var subjectSelect = document.getElementById("filter-subject");
  var typeSelect = document.getElementById("filter-type");
  var count = document.getElementById("result-count");

  // Fill a drop-down with each different value once
  function fillOptions(select, key) {
    var seen = [];
    for (var i = 0; i < MATERIALS.length; i++) {
      if (seen.indexOf(MATERIALS[i][key]) === -1) { seen.push(MATERIALS[i][key]); }
    }
    seen.sort();
    for (var j = 0; j < seen.length; j++) {
      var option = el("option", "", seen[j]);
      option.value = seen[j];
      select.appendChild(option);
    }
  }
  fillOptions(subjectSelect, "subject");
  fillOptions(typeSelect, "type");

  function show() {
    var words = search.value.trim().toLowerCase();
    grid.innerHTML = "";
    var shown = 0;
    for (var i = 0; i < MATERIALS.length; i++) {
      var m = MATERIALS[i];
      var allText = (m.title + " " + m.text + " " + m.subject).toLowerCase();
      var okText = allText.indexOf(words) !== -1;
      var okSubject = subjectSelect.value === "all" || subjectSelect.value === m.subject;
      var okType = typeSelect.value === "all" || typeSelect.value === m.type;
      if (okText && okSubject && okType) {
        var card = el("article", "card material");
        card.appendChild(el("h3", "", m.title));
        card.appendChild(el("p", "", m.text));
        card.appendChild(el("span", "tag", m.subject));
        card.appendChild(el("span", "tag", m.type));
        grid.appendChild(card);
        shown++;
      }
    }
    count.textContent = shown + " of " + MATERIALS.length + " materials shown";
    if (shown === 0) { grid.appendChild(el("p", "muted", "No materials match. Try another keyword.")); }
  }

  search.addEventListener("input", show);
  subjectSelect.addEventListener("change", show);
  typeSelect.addEventListener("change", show);
  show();
}

/* ---------- Grading guide page ---------- */
function setupGradingGuide() {
  var buttons = document.getElementById("scheme-buttons");
  if (!buttons) { return; }
  var detail = document.getElementById("scheme-detail");

  function showScheme(index) {
    var s = SCHEMES[index];

    // Highlight the chosen button
    var all = buttons.querySelectorAll("button");
    for (var i = 0; i < all.length; i++) {
      all[i].setAttribute("aria-pressed", i === index ? "true" : "false");
    }

    // Build the details box
    detail.innerHTML = "";
    detail.appendChild(el("h3", "", s.name + " (" + s.credits + " credit hours)"));
    for (var p = 0; p < s.parts.length; p++) {
      var row = el("div", "weight-row");
      row.appendChild(el("span", "", s.parts[p][0]));
      var bar = el("div", "bar");
      var fill = el("div", "bar-fill");
      fill.style.width = s.parts[p][1] + "%";
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el("strong", "", s.parts[p][1] + "%"));
      detail.appendChild(row);
    }
    detail.appendChild(el("h3", "", "Tips"));
    var tips = el("ul", "tips");
    for (var t = 0; t < s.tips.length; t++) {
      tips.appendChild(el("li", "", s.tips[t]));
    }
    detail.appendChild(tips);
  }

  // One button per course
  for (var i = 0; i < SCHEMES.length; i++) {
    var b = el("button", "", SCHEMES[i].name);
    b.type = "button";
    b.setAttribute("data-index", i);
    b.addEventListener("click", function () {
      showScheme(Number(this.getAttribute("data-index")));
    });
    buttons.appendChild(b);
  }
  showScheme(0);
}

/* ---------- Planner page: tabs ---------- */
function setupTabs() {
  var tabButtons = document.querySelectorAll(".tab-btn");
  if (tabButtons.length === 0) { return; }
  var panels = document.querySelectorAll(".tab-panel");

  function openTab(name) {
    for (var i = 0; i < tabButtons.length; i++) {
      if (tabButtons[i].getAttribute("data-tab") === name) {
        tabButtons[i].classList.add("active");
      } else {
        tabButtons[i].classList.remove("active");
      }
    }
    for (var j = 0; j < panels.length; j++) {
      if (panels[j].id === name) {
        panels[j].classList.add("active");
      } else {
        panels[j].classList.remove("active");
      }
    }
  }

  for (var i = 0; i < tabButtons.length; i++) {
    tabButtons[i].addEventListener("click", function () {
      openTab(this.getAttribute("data-tab"));
    });
  }

  if (window.location.hash === "#schedule") { openTab("schedule"); }
  else { openTab("calculator"); }
}

/* ---------- Planner page: course grade calculator ---------- */
function setupCourseCalculator() {
  var form = document.getElementById("assessment-form");
  if (!form) { return; }
  var assessments = [];
  var body = document.getElementById("assessment-body");
  var errorBox = document.getElementById("assessment-error");
  var resultBox = document.getElementById("course-result");

  function show() {
    body.innerHTML = "";
    var totalWeight = 0;
    var weightedSum = 0;

    for (var i = 0; i < assessments.length; i++) {
      var a = assessments[i];
      totalWeight += a.weight;
      weightedSum += a.score * a.weight;

      var row = el("tr");
      row.appendChild(el("td", "", a.name));
      row.appendChild(el("td", "", a.score + "%"));
      row.appendChild(el("td", "", a.weight + "%"));
      var cell = el("td");
      var remove = el("button", "btn btn-danger btn-small", "Remove");
      remove.type = "button";
      remove.setAttribute("data-index", i);
      remove.addEventListener("click", function () {
        assessments.splice(Number(this.getAttribute("data-index")), 1);
        show();
      });
      cell.appendChild(remove);
      row.appendChild(cell);
      body.appendChild(row);
    }

    resultBox.innerHTML = "";
    if (assessments.length === 0) {
      resultBox.appendChild(el("p", "muted", "Add at least one assessment to see your course percentage."));
      return;
    }

    var percent = weightedSum / totalWeight;
    var grade = getGrade(percent);
    resultBox.appendChild(el("p", "result-line", "Course percentage: " + percent.toFixed(2) + "%"));
    resultBox.appendChild(el("p", "result-line", "Letter grade: " + grade.letter + " (" + grade.points.toFixed(1) + " points)"));

    var note = "Based on " + totalWeight + "% of the course graded so far.";
    if (totalWeight > 100) { note = "Your weights add up to " + totalWeight + "%, which is more than 100%. Check them."; }
    resultBox.appendChild(el("p", "small muted", note));

    // Button that copies this result into the GPA form below
    var send = el("button", "btn btn-outline btn-small", "Use in semester GPA");
    send.type = "button";
    send.addEventListener("click", function () {
      var title = document.getElementById("course-title").value.trim();
      if (title === "") { title = "Untitled course"; }
      document.getElementById("gpa-name").value = title;
      document.getElementById("gpa-percent").value = percent.toFixed(2);
      document.getElementById("gpa-credits").focus();
    });
    resultBox.appendChild(send);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("a-name").value.trim();
    var score = parseFloat(document.getElementById("a-score").value);
    var weight = parseFloat(document.getElementById("a-weight").value);
    errorBox.textContent = "";

    if (name === "") { errorBox.textContent = "Enter a name, such as Midterm."; return; }
    if (isNaN(score) || score < 0 || score > 100) { errorBox.textContent = "Score must be between 0 and 100."; return; }
    if (isNaN(weight) || weight <= 0 || weight > 100) { errorBox.textContent = "Weight must be more than 0 and at most 100."; return; }

    assessments.push({ name: name, score: score, weight: weight });
    form.reset();
    show();
  });
  show();
}

/* ---------- Planner page: semester GPA calculator ---------- */
function setupGpaCalculator() {
  var form = document.getElementById("gpa-form");
  if (!form) { return; }
  var courses = [];
  var body = document.getElementById("gpa-body");
  var errorBox = document.getElementById("gpa-error");
  var resultBox = document.getElementById("gpa-result");

  function show() {
    body.innerHTML = "";
    var points = 0;
    var credits = 0;

    for (var i = 0; i < courses.length; i++) {
      var c = courses[i];
      var grade = getGrade(c.percent);
      points += grade.points * c.credits;
      credits += c.credits;

      var row = el("tr");
      row.appendChild(el("td", "", c.name));
      row.appendChild(el("td", "", c.percent + "%"));
      row.appendChild(el("td", "", grade.letter + " (" + grade.points.toFixed(1) + ")"));
      row.appendChild(el("td", "", String(c.credits)));
      var cell = el("td");
      var remove = el("button", "btn btn-danger btn-small", "Remove");
      remove.type = "button";
      remove.setAttribute("data-index", i);
      remove.addEventListener("click", function () {
        courses.splice(Number(this.getAttribute("data-index")), 1);
        show();
      });
      cell.appendChild(remove);
      row.appendChild(cell);
      body.appendChild(row);
    }

    resultBox.innerHTML = "";
    if (courses.length === 0) {
      resultBox.appendChild(el("p", "muted", "Add your courses to calculate a semester GPA."));
      return;
    }
    var gpa = points / credits;
    resultBox.appendChild(el("p", "result-line", "Semester GPA: " + gpa.toFixed(2)));
    resultBox.appendChild(el("p", "result-line", "Total credit hours: " + credits));
    resultBox.appendChild(el("p", "", getStanding(gpa)));
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("gpa-name").value.trim();
    var percent = parseFloat(document.getElementById("gpa-percent").value);
    var credits = parseFloat(document.getElementById("gpa-credits").value);
    errorBox.textContent = "";

    if (name === "") { errorBox.textContent = "Enter a course name."; return; }
    if (isNaN(percent) || percent < 0 || percent > 100) { errorBox.textContent = "Final percentage must be between 0 and 100."; return; }
    if (isNaN(credits) || credits <= 0 || credits > 10) { errorBox.textContent = "Credit hours must be between 0.5 and 10."; return; }

    courses.push({ name: name, percent: percent, credits: credits });
    form.reset();
    show();
  });
  show();
}

/* ---------- Planner page: weekly study schedule ---------- */
var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function setupSchedule() {
  var form = document.getElementById("schedule-form");
  if (!form) { return; }
  var blocks = loadList("planner_blocks", []);
  var timetable = document.getElementById("timetable");
  var errorBox = document.getElementById("schedule-error");

  function show() {
    timetable.innerHTML = "";
    for (var d = 0; d < DAYS.length; d++) {
      var column = el("div", "day-col");
      column.appendChild(el("h3", "", DAYS[d]));

      var found = 0;
      for (var i = 0; i < blocks.length; i++) {
        if (blocks[i].day !== DAYS[d]) { continue; }
        found++;
        var b = blocks[i];
        var box = el("div", "block");
        box.appendChild(el("strong", "", b.slot));
        box.appendChild(el("span", "", b.subject + ": " + b.focus));
        var done = el("button", "btn btn-outline btn-small", "Done");
        done.type = "button";
        done.setAttribute("data-id", b.id);
        done.addEventListener("click", function () {
          var id = Number(this.getAttribute("data-id"));
          var keep = [];
          for (var k = 0; k < blocks.length; k++) {
            if (blocks[k].id !== id) { keep.push(blocks[k]); }
          }
          blocks = keep;
          saveList("planner_blocks", blocks);
          show();
        });
        box.appendChild(done);
        column.appendChild(box);
      }
      if (found === 0) { column.appendChild(el("p", "empty-note", "Free day")); }
      timetable.appendChild(column);
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var subject = document.getElementById("s-subject").value.trim();
    var day = document.getElementById("s-day").value;
    var slot = document.getElementById("s-slot").value;
    var focus = document.getElementById("s-focus").value.trim();
    errorBox.textContent = "";

    if (subject === "" || focus === "") { errorBox.textContent = "Enter both a subject and a task focus."; return; }

    // Only one block per day and time slot
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].day === day && blocks[i].slot === slot) {
        errorBox.textContent = day + " at " + slot + " is already taken. Pick another slot.";
        return;
      }
    }

    blocks.push({ id: Date.now(), subject: subject, day: day, slot: slot, focus: focus });
    saveList("planner_blocks", blocks);
    document.getElementById("s-subject").value = "";
    document.getElementById("s-focus").value = "";
    show();
  });
  show();
}

/* ---------- Activities and exams page ---------- */
function setupActivities() {
  var form = document.getElementById("task-form");
  if (!form) { return; }
  var list = document.getElementById("task-list");
  var filter = document.getElementById("task-filter");
  var errorBox = document.getElementById("task-error");

  function updateProgress() {
    var done = 0;
    for (var i = 0; i < tasks.length; i++) {
      if (tasks[i].done) { done++; }
    }
    var percent = 0;
    if (tasks.length > 0) { percent = Math.round((done / tasks.length) * 100); }
    document.getElementById("progress-fill").style.width = percent + "%";
    document.getElementById("progress-text").textContent = done + " of " + tasks.length + " completed (" + percent + "%)";
  }

  function show() {
    list.innerHTML = "";
    var sorted = tasks.slice();
    sorted.sort(byDate);
    var shown = 0;

    for (var i = 0; i < sorted.length; i++) {
      var t = sorted[i];
      if (filter.value === "pending" && t.done) { continue; }
      if (filter.value === "completed" && !t.done) { continue; }
      shown++;

      var card = el("article", "card task");
      if (t.done) { card.classList.add("done"); }
      var info = el("div");
      info.appendChild(el("h3", "", t.title));
      info.appendChild(el("p", "small muted", t.course + ", due " + formatDate(t.date)));
      info.appendChild(el("span", "tag", t.type));
      info.appendChild(el("span", "tag " + t.priority.toLowerCase(), t.priority + " priority"));
      if (!t.done && t.date < todayIso()) { info.appendChild(el("span", "tag overdue", "Overdue")); }
      card.appendChild(info);

      var actions = el("div", "task-actions");
      var toggle = el("button", "btn btn-outline btn-small", t.done ? "Mark pending" : "Mark completed");
      toggle.type = "button";
      toggle.setAttribute("data-id", t.id);
      toggle.addEventListener("click", function () {
        var id = Number(this.getAttribute("data-id"));
        for (var k = 0; k < tasks.length; k++) {
          if (tasks[k].id === id) { tasks[k].done = !tasks[k].done; }
        }
        saveList("planner_tasks", tasks);
        show();
      });
      var remove = el("button", "btn btn-danger btn-small", "Delete");
      remove.type = "button";
      remove.setAttribute("data-id", t.id);
      remove.addEventListener("click", function () {
        var id = Number(this.getAttribute("data-id"));
        var keep = [];
        for (var k = 0; k < tasks.length; k++) {
          if (tasks[k].id !== id) { keep.push(tasks[k]); }
        }
        tasks = keep;
        saveList("planner_tasks", tasks);
        show();
      });
      actions.appendChild(toggle);
      actions.appendChild(remove);
      card.appendChild(actions);
      list.appendChild(card);
    }

    if (shown === 0) { list.appendChild(el("p", "muted", "No activities in this view yet.")); }
    updateProgress();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var title = document.getElementById("t-title").value.trim();
    var course = document.getElementById("t-course").value.trim();
    var date = document.getElementById("t-date").value;
    errorBox.textContent = "";

    if (title === "" || course === "") { errorBox.textContent = "Enter a title and a course."; return; }
    if (date === "") { errorBox.textContent = "Choose a due date."; return; }

    tasks.push({
      id: Date.now(), title: title, course: course, date: date,
      type: document.getElementById("t-type").value,
      priority: document.getElementById("t-priority").value,
      done: false
    });
    saveList("planner_tasks", tasks);
    form.reset();
    show();
  });
  filter.addEventListener("change", show);
  show();
}

/* ---------- Contact form ---------- */
function setupContact() {
  var form = document.getElementById("contact-form");
  if (!form) { return; }

  // Show or clear the error under one field. Returns true if the field is OK.
  function setError(id, message) {
    document.getElementById(id + "-error").textContent = message;
    if (message === "") { document.getElementById(id).classList.remove("invalid"); }
    else { document.getElementById(id).classList.add("invalid"); }
    return message === "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("c-name").value.trim();
    var email = document.getElementById("c-email").value.trim();
    var category = document.getElementById("c-category").value;
    var message = document.getElementById("c-message").value.trim();

    var nameOk = setError("c-name", name.length < 2 ? "Enter your name (at least 2 characters)." : "");
    var emailOk = setError("c-email", email.indexOf("@") < 1 || email.indexOf(".") < 0 ? "Enter a valid email, such as name@university.edu." : "");
    var categoryOk = setError("c-category", category === "" ? "Choose a category." : "");
    var messageOk = setError("c-message", message.length < 20 ? "Write at least 20 characters (" + message.length + " so far)." : "");

    var status = document.getElementById("form-status");
    if (nameOk && emailOk && categoryOk && messageOk) {
      status.className = "message success";
      status.textContent = "Thanks, " + name + ". Your form is valid, but nothing was sent because this site has no backend.";
      form.reset();
    } else {
      status.className = "message error";
      status.textContent = "Please fix the highlighted fields and try again.";
    }
  });
}

/* ---------- Start ---------- */
setupNav();
setupHome();
setupMaterials();
setupGradingGuide();
setupTabs();
setupCourseCalculator();
setupGpaCalculator();
setupSchedule();
setupActivities();
setupContact();
