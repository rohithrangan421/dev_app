frappe.pages['timesheet-calendar-1'].on_page_load = function(wrapper) {
	var page = frappe.ui.make_app_page({
		parent: wrapper,
		title: 'timesheet',
		single_column: true
	});
}
frappe.provide("timesheet-calendar-1");

frappe.pages["timesheet-calendar-1"].on_page_load = function (wrapper) {
  // Make a basic page shell (title, single column)
  const page = frappe.ui.make_app_page({
    parent: wrapper,
    title: "Month View",
    single_column: true,
  });

  // Inject our HTML template (from the page's .html) into the page body
  $(frappe.render_template("timesheet-calendar-1")).appendTo(page.body);

  // Load Vue (local file) then mount the app
  frappe.require("/assets/dev_app/lib/vue.global.prod.js", () => {
    const { createApp, ref, computed, onMounted } = Vue;

    const App = {
      setup() {
        const current = ref(new Date());
        const employees = ref([]); // [{name, employee_name, designation, image}]
        // dataMap: { employee_name: { 'YYYY-MM-DD': [{label,time,color}] } }
        const dataMap = ref({});

        const monthLabel = computed(() =>
          current.value.toLocaleDateString("en-US", { month: "long", year: "numeric" })
        );

        const daysInMonth = computed(() => {
          const y = current.value.getFullYear();
          const m = current.value.getMonth();
          const days = [];
          const last = new Date(y, m + 1, 0).getDate();
          for (let i = 1; i <= last; i++) days.push(new Date(y, m, i));
          return days;
        });

        function headerCell(d) {
          const wd = d.toLocaleDateString("en-US", { weekday: "short" });
          const dd = ("0" + d.getDate()).slice(-2);
          return `${wd} ${dd}`;
        }

        function isoDate(d) {
          return d.toISOString().slice(0, 10);
        }

        function prevMonth() {
          current.value = new Date(current.value.getFullYear(), current.value.getMonth() - 1, 1);
          fetchData();
        }
        function nextMonth() {
          current.value = new Date(current.value.getFullYear(), current.value.getMonth() + 1, 1);
          fetchData();
        }

        function getShifts(emp, day) {
          const key = emp.name; // Employee ID
          const dateStr = isoDate(day);
          return (dataMap.value[key] && dataMap.value[key][dateStr]) || [];
        }

        function fetchData() {
          const y = current.value.getFullYear();
          const m = current.value.getMonth();
          const start = new Date(y, m, 1);
          const end = new Date(y, m + 1, 0);

          return frappe
            .call({
              method:
                "dev_app.dev_app.page.timesheet_calendar.timesheet_calendar.get_month_data",
              args: {
                start: isoDate(start),
                end: isoDate(end),
              },
            })
            .then((r) => {
              const message = r.message || { employees: [], shifts: [] };
              employees.value = message.employees || [];

              const map = {};
              (message.shifts || []).forEach((s) => {
                const emp = s.employee; // employee ID
                if (!map[emp]) map[emp] = {};
                if (!map[emp][s.date]) map[emp][s.date] = [];
                map[emp][s.date].push({
                  label: s.label,
                  time: s.time,
                  color: s.color || "blue",
                });
              });
              dataMap.value = map;
            });
        }

        onMounted(fetchData);

        return {
          employees,
          daysInMonth,
          monthLabel,
          headerCell,
          prevMonth,
          nextMonth,
          getShifts,
        };
      },

      // Inline template — keeps things simple (no build step)
      template: `
        <div class="ts-toolbar">
          <div class="title">Month View</div>
          <div>
            <button class="btn btn-default btn-sm" @click="prevMonth">‹</button>
            <span class="mx-2">{{ monthLabel }}</span>
            <button class="btn btn-default btn-sm" @click="nextMonth">›</button>
            <button class="btn btn-primary btn-sm">Create</button>
          </div>
        </div>

        <div class="ts-grid">
          <table class="ts-table">
            <thead>
              <tr>
                <th class="emp-cell sticky-col">Employee</th>
                <th v-for="d in daysInMonth" :key="d.getTime()" class="text-center">
                  {{ headerCell(d) }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="emp in employees" :key="emp.name">
                <td class="emp-cell sticky-col">
                  <div class="d-flex align-items-center">
                    <img v-if="emp.image" :src="emp.image" class="avatar">
                    <div>
                      <div class="fw-bold">{{ emp.employee_name || emp.name }}</div>
                      <div class="small-muted">{{ emp.designation || '' }}</div>
                    </div>
                  </div>
                </td>

                <td v-for="d in daysInMonth" :key="d.getTime()" style="min-width:120px">
                  <div v-for="s in getShifts(emp, d)"
                       :key="s.label + s.time"
                       class="shift-pill"
                       :class="{'pill-blue': s.color==='blue', 'pill-red': s.color==='red', 'pill-green': s.color==='green'}">
                    <div>{{ s.label }}</div>
                    <div class="time">{{ s.time }}</div>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      `,
    };

    createApp(App).mount("#timesheet_calendar_app");
  });
};


frappe.pages['timesheet_calendar'].on_page_load = function(wrapper) {
    // Create page layout
    let page = frappe.ui.make_app_page({
        parent: wrapper,
        title: 'Timesheet Calendar',
        single_column: true
    });

    // Add mount point
    $(frappe.render_template(`<div id="timesheet-calendar"></div>`)).appendTo(page.body);

    // Import Vue & Component
    const { createApp } = Vue;  // Vue runtime you added in assets
    import("/assets/dev_app/components/TimesheetCalendar.js").then(module => {
        const TimesheetCalendar = module.default;
        createApp(TimesheetCalendar).mount("#timesheet-calendar");
    });
};
x