<template>
  <div class="p-4">
    <!-- Toolbar -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-semibold">Month View</h2>
      <div class="flex items-center space-x-2">
        <button @click="prevMonth" class="px-2 py-1 bg-gray-200 rounded">←</button>
        <span class="font-medium">{{ monthYear }}</span>
        <button @click="nextMonth" class="px-2 py-1 bg-gray-200 rounded">→</button>
        <button class="px-4 py-2 bg-black text-white rounded">Create</button>
      </div>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto">
      <table class="min-w-full border border-gray-200">
        <thead class="bg-gray-100">
          <tr>
            <th class="w-48 px-2 py-2 text-left">Employee</th>
            <th v-for="day in daysInMonth" :key="day" class="px-2 py-2 text-center">
              {{ formatDate(day) }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="emp in employees" :key="emp.id" class="border-t">
            <!-- Employee Name + Role -->
            <td class="px-2 py-2">
              <div class="flex items-center space-x-2">
                <img v-if="emp.avatar" :src="emp.avatar" class="w-8 h-8 rounded-full" />
                <div>
                  <div class="font-semibold">{{ emp.name }}</div>
                  <div class="text-xs text-gray-500">{{ emp.role }}</div>
                </div>
              </div>
            </td>

            <!-- Shifts -->
            <td v-for="day in daysInMonth" :key="day" class="px-2 py-2 text-center align-top">
              <div v-for="shift in getShifts(emp, day)" :key="shift.label" 
                   class="rounded-lg p-1 text-xs text-white"
                   :class="shiftColor(shift.color)">
                <div>{{ shift.label }}</div>
                <div class="text-[10px]">{{ shift.time }}</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue"
import { employees } from "./mockData"

const currentDate = ref(new Date())

const daysInMonth = computed(() => {
  let year = currentDate.value.getFullYear()
  let month = currentDate.value.getMonth()
  let days = []
  let lastDay = new Date(year, month + 1, 0).getDate()
  for (let i = 1; i <= lastDay; i++) {
    days.push(new Date(year, month, i))
  }
  return days
})

const monthYear = computed(() => {
  return currentDate.value.toLocaleDateString("en-US", { month: "long", year: "numeric" })
})

function prevMonth() {
  currentDate.value = new Date(currentDate.value.setMonth(currentDate.value.getMonth() - 1))
}
function nextMonth() {
  currentDate.value = new Date(currentDate.value.setMonth(currentDate.value.getMonth() + 1))
}

function formatDate(date) {
  return date.toLocaleDateString("en-US", { weekday: "short", day: "numeric" })
}

function getShifts(emp, day) {
  return emp.shifts.filter(s => s.date === day.toISOString().split("T")[0])
}

function shiftColor(color) {
  return {
    "bg-blue-500": color === "blue",
    "bg-red-400": color === "red",
    "bg-purple-500": color === "purple",
    "bg-green-500": color === "green",
    "bg-orange-400": color === "orange"
  }
}

</script>
