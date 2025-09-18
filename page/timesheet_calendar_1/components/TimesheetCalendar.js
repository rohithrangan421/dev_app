export default {
  template: `
    <div class="p-4">
      <!-- Paste your <template> code here -->
    </div>
  `,
  setup() {
    const { ref, computed } = Vue;
    const employees = window.mockEmployees; // or frappe.call later
    const currentDate = ref(new Date());

    const daysInMonth = computed(() => {
      let year = currentDate.value.getFullYear();
      let month = currentDate.value.getMonth();
      let days = [];
      let lastDay = new Date(year, month + 1, 0).getDate();
      for (let i = 1; i <= lastDay; i++) {
        days.push(new Date(year, month, i));
      }
      return days;
    });

    const monthYear = computed(() =>
      currentDate.value.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    );

    function prevMonth() {
      currentDate.value = new Date(currentDate.value.setMonth(currentDate.value.getMonth() - 1));
    }
    function nextMonth() {
      currentDate.value = new Date(currentDate.value.setMonth(currentDate.value.getMonth() + 1));
    }
    function formatDate(date) {
      return date.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
    }
    function getShifts(emp, day) {
      return emp.shifts.filter(s => s.date === day.toISOString().split("T")[0]);
    }
    function shiftColor(color) {
      return {
        "bg-blue-500": color === "blue",
        "bg-red-400": color === "red",
        "bg-purple-500": color === "purple",
        "bg-green-500": color === "green",
        "bg-orange-400": color === "orange"
      };
    }

    return {
      employees,
      currentDate,
      daysInMonth,
      monthYear,
      prevMonth,
      nextMonth,
      formatDate,
      getShifts,
      shiftColor
    };
  }
};
