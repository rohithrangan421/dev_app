frappe.pages['weekly_roster'].on_page_load = function(wrapper) {
	var page = frappe.ui.make_app_page({
		parent: wrapper,
		title: 'Weekly Roster',
		single_column: true
	});
}

frappe.ui.form.on('Weekly Roster', {
    onload: function(frm) {
        const app = document.getElementById("app");

        // Table skeleton
        const tableHTML = `
        <h1 class="text-2xl font-bold mb-4">Weekly Roster</h1>
        <table class="border-collapse border border-gray-300 w-full">
            <thead>
                <tr class="bg-gray-200">
                    <th class="border border-gray-300 p-2">Employee</th>
                    <th class="border border-gray-300 p-2">Mon</th>
                    <th class="border border-gray-300 p-2">Tue</th>
                    <th class="border border-gray-300 p-2">Wed</th>
                    <th class="border border-gray-300 p-2">Thu</th>
                    <th class="border border-gray-300 p-2">Fri</th>
                    <th class="border border-gray-300 p-2">Sat</th>
                    <th class="border border-gray-300 p-2">Sun</th>
                </tr>
            </thead>
            <tbody id="roster-body">
                <tr><td colspan="8" class="text-center p-2">Loading...</td></tr>
            </tbody>
        </table>
        `;
        app.innerHTML = tableHTML;

        // Fetch data from backend
        frappe.call({
            method: "dev_app.dev.page.weekly_roster.weekly_roster.get_weekly_roster",
            callback: function(r) {
                const roster = r.message;
                const tbody = document.getElementById("roster-body");
                tbody.innerHTML = '';
                
                roster.forEach(emp => {
                    const row = `<tr>
                        <td class="border border-gray-300 p-2">${emp.employee}</td>
                        <td class="border border-gray-300 p-2">${emp.Mon}</td>
                        <td class="border border-gray-300 p-2">${emp.Tue}</td>
                        <td class="border border-gray-300 p-2">${emp.Wed}</td>
                        <td class="border border-gray-300 p-2">${emp.Thu}</td>
                        <td class="border border-gray-300 p-2">${emp.Fri}</td>
                        <td class="border border-gray-300 p-2">${emp.Sat}</td>
                        <td class="border border-gray-300 p-2">${emp.Sun}</td>
                    </tr>`;
                    tbody.innerHTML += row;
                });
            }
        });
    }
});
