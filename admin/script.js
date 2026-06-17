let dashboard=document.getElementById("dashboard");
let student=document.getElementById("student");
let teacher=document.getElementById("teacher");
let logout=document.getElementById("logout");
let display=document.querySelector(".dis");
let selectedStudentId = null;

student.addEventListener("click",()=>{
    display.innerHTML=`<input type="button" id="fetch" value="Search">
            <h1>Details</h1>
            <table class="table">
                <thead>
                    <tr>
                        <th scope="col">Sr_No</th>
                        <th scope="col">Name</th>
                        <th scope="col">Class</th>
                        <th scope="col">IQ</th>
                        <th scope="col">Age</th>
                        <th scope="col">Gender</th>
                        <th scope="col">Phone No</th>
                        <th scope="col">Address</th>
                        <th scope="col">Add</th>
                        <th scope="col">Reject</th>
                    </tr>
                </thead>
                <tbody id="tbody"></tbody>
                </table>`;
    let fetchbtn=document.getElementById("fetch");
    fetchbtn.addEventListener("click", loadStudents);
})
dashboard.addEventListener("click", () => {
    display.innerHTML = `<div class="btn-group m-3">
                <button type="button" class="btn btn-secondary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">Select the class</button>
                <ul class="dropdown-menu dropdown-menu-end">
                        <li><button class="dropdown-item" id="1" type="button">1st</button></li>
                        <li><button class="dropdown-item" id="2" type="button">2nd</button></li>
                        <li><button class="dropdown-item" id="3" type="button">3rd</button></li>
                        <li><button class="dropdown-item" id="4" type="button">4th</button></li>
                        <li><button class="dropdown-item" id="5" type="button">5th</button></li>
                        <li><button class="dropdown-item" id="6" type="button">6th</button></li>
                        <li><button class="dropdown-item" id="7" type="button">7th</button></li>
                        <li><button class="dropdown-item" id="8" type="button">8th</button></li>
                        <li><button class="dropdown-item" id="9" type="button">9th</button></li>
                        <li><button class="dropdown-item" id="10" type="button">10th</button></li>
                        <li><button class="dropdown-item" id="11" type="button">11th</button></li>
                        <li><button class="dropdown-item" id="12" type="button">12th</button></li>
                </ul>
            </div>`;
            let one=document.getElementById("1");
            let two=document.getElementById("2");
            let three=document.getElementById("3");
            let four=document.getElementById("4");
            let five=document.getElementById("5");
            let six=document.getElementById("6");
            let seven=document.getElementById("7");
            let eight=document.getElementById("8");
            let nine=document.getElementById("9");
            let ten=document.getElementById("10");
            let eleven=document.getElementById("11");
            let twelve=document.getElementById("12");
            
});


async function loadStudents(){
    let table = document.getElementById("tbody");
    let value = 1;
    table.innerHTML = "";

    let response = await fetch("http://localhost:3000/show");
    let result = await response.json();

    for(let data of result.data){
        table.innerHTML += `
            <tr>
                <th scope='row'>${value++}</th>
                <td>${data.name}</td>
                <td>${data.class}</td>
                <td>${data.iq}</td>
                <td>${data.age}</td>
                <td>${data.gender}</td>
                <td>${data.phoneno}</td>
                <td>${data.address}</td>
                <td>
                    <input
                        type="button"
                        class="accept"
                        value="accept"
                        data-id="${data._id}">
                </td>
                <td>
                    <input
                        type="button"
                        class="reject"
                        value="reject"
                        data-id="${data._id}">
                </td>
            </tr>`;
    }
}
display.addEventListener("click", async (e) => {

    // ==========================
    // CLASS SELECTION
    // ==========================
    if (e.target.classList.contains("dropdown-item")) {

        let selectedClass = e.target.id;

        let response = await fetch("http://localhost:3000/findclass", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id: selectedClass })
        });

        let result = await response.json();

        let html = "";

        result.data.forEach(section => {

            let chairs = "";

            for (let i = 1; i <= section.maxStrength; i++) {

                let occupied = section.students.some(
                    student => student.seat === i
                );

                chairs += `
                    <button
                        class="seat ${occupied ? 'occupied' : 'empty'}"
                        data-seat="${i}"
                        data-class="${section.class}"
                        data-section="${section.section}">
                        ${i}
                    </button>
                `;
            }

            html += `
                <div class="card p-3 m-3">
                    <h3>
                        Class ${section.class}
                        -
                        Section ${section.section}
                    </h3>

                    <div class="chairs-container">
                        ${chairs}
                    </div>
                </div>
            `;
        });

        display.innerHTML = html;

        return;
    }

    // ==========================
    // SEAT CLICK
    // ==========================
    if (e.target.classList.contains("seat")) {

        if (!selectedStudentId) {
            alert("Please select a student first");
            return;
        }

        if (e.target.classList.contains("occupied")) {
            alert("Seat already occupied");
            return;
        }

        let seatNo = Number(e.target.dataset.seat);
        let classNo = Number(e.target.dataset.class);
        let section = e.target.dataset.section;

        let response = await fetch("http://localhost:3000/accept", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: selectedStudentId,
                classNo,
                section,
                seatNo
            })
        });

        let result = await response.json();

        if (!response.ok) {
            alert(result.message || "Failed");
            return;
        }

        alert("Student Added Successfully");

        selectedStudentId = null;

        // Reload current class automatically
        let refreshResponse =
            await fetch("http://localhost:3000/findclass", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: classNo
                })
            });

        let refreshResult =
            await refreshResponse.json();

        let html = "";

        refreshResult.data.forEach(sectionData => {

            let chairs = "";

            for (
                let i = 1;
                i <= sectionData.maxStrength;
                i++
            ) {

                let occupied =
                    sectionData.students.some(
                        student =>
                            student.seat === i
                    );

                chairs += `
                    <button
                        class="seat ${occupied ? 'occupied' : 'empty'}"
                        data-seat="${i}"
                        data-class="${sectionData.class}"
                        data-section="${sectionData.section}">
                        ${i}
                    </button>
                `;
            }

            html += `
                <div class="card p-3 m-3">
                    <h3>
                        Class ${sectionData.class}
                        -
                        Section ${sectionData.section}
                    </h3>

                    <div class="chairs-container">
                        ${chairs}
                    </div>
                </div>
            `;
        });

        display.innerHTML = html;

        return;
    }

    // ==========================
    // ACCEPT
    // ==========================
    if (e.target.classList.contains("accept")) {

        selectedStudentId = e.target.dataset.id;

        alert(
            "Select class and seat for this student"
        );

        dashboard.click();

        return;
    }

    // ==========================
    // REJECT
    // ==========================
    if (e.target.classList.contains("reject")) {

        let id = e.target.dataset.id;

        await fetch("http://localhost:3000/reject", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ id })
        });

        await loadStudents();

        return;
    }

});