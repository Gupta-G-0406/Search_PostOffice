document.getElementById("wrapper").style.display = "none";
let IP = null;
let allPostOffices = []; // Global store for search filtering

// Step 1: Get IP Address
document.addEventListener("DOMContentLoaded", function () {
  fetch("https://api.ipify.org/?format=json")
    .then((response) => response.json())
    .then((data) => {
      IP = data.ip;
      document.getElementById("ip").textContent = IP;
    })
    .catch((error) => console.error("Error fetching IP:", error));
});

document.querySelector(".btn").addEventListener("click", () => {
  if (!IP) {
    alert("Please wait, IP is loading...");
    return;
  }
  document.getElementById("container").style.display = "none";
  document.getElementById("wrapper").style.display = "block";
  fetchUserInformationUsingIPAddress(IP);
});

// Step 2: Fetch Info
async function fetchUserInformationUsingIPAddress(ip) {
  let response = await fetch(`https://ipapi.co/${ip}/json/`);
  let data = await response.json();

  displayInformation(data);
  displayUserLocation(data.latitude, data.longitude);
  displayCurrentTime(data.timezone, data.postal);
  displayLocalPostOffices(data.postal);
}

// Step 3: Map

// ... (Keep your IP fetching logic as is)

// Step 3: Map Fix
function displayUserLocation(lat, lon) {
  let mapElem = document.getElementById("map-info");
  // Fixed the template literal syntax ${lat}
  mapElem.innerHTML = `
    <h1>Your Current Location</h1>
    <iframe src="https://maps.google.com/maps?q=${lat},${lon}&z=15&output=embed" width="100%" height="400" frameborder="0" style="border:0"></iframe>
    `;
}

function displayInformation(data) {
  let userInfo = document.getElementById("user-info-container");
  userInfo.innerHTML = `
        <h4>IP Address : <span class="ip">${data.ip}</span></h4>
        <div class="small-info">
        <div class="info"><div>Long: <span class="ip">${data.longitude}</span></div>
        <div>Lat: <span class="ip">${data.latitude}</span></div></div>
            <div class="info" >
            <div>City: <span class="ip">${data.city}</span></div>
            <div>Region: <span class="ip">${data.region}</span></div></div>
            <div class="info"><div>Organisation: <span class="ip">${data.org}</span></div>
            <div>Hostname: <span class="ip">${data.asn}</span></div></div>
        </div>
    `;
}

// Step 4: Timezone
function displayCurrentTime(timezone, postal) {
  let timeString = new Date().toLocaleString("en-US", { timeZone: timezone });
  let postElem = document.getElementById("post-office-detail");
  postElem.innerHTML = `
        <h1>More Information About You</h1>
        <p>Time Zone: <span class="ip">${timezone}</span></p>
        <p>Date And Time: <span class="ip">${timeString}</span></p>
        <p>Pincode: <span class="ip">${postal}</span></p>
    `;
}

// Step 5: Post Offices
async function displayLocalPostOffices(pinCode) {
  try {
    let response = await fetch(
      `https://api.postalpincode.in/pincode/${pinCode}`,
    );
    let data = await response.json();

    if (data[0].Status === "Error") {
      alert("No post offices found for this pincode.");
      return;
    }

    allPostOffices = data[0].PostOffice; // Store for filtering
    renderPostOffices(allPostOffices);
  } catch (err) {
    console.error("Error fetching post offices:", err);
  }
}

function renderPostOffices(offices) {
  let postList = document.getElementById("post-cards-list");
  postList.innerHTML = ""; // Clear current list

  offices.forEach((elem) => {
    let div = document.createElement("div");
    div.className = "card";
    div.innerHTML = `
            <p>Name: <span class="ip">${elem.Name}</span></p>
            <p>Branch Type: <span class="ip">${elem.BranchType}</span></p>
            <p>Delivery Status: <span class="ip">${elem.DeliveryStatus}</span></p>
            <p>District: <span class="ip">${elem.District}</span></p>
            <p>Division: <span class="ip">${elem.Division}</span></p>
        `;
    postList.appendChild(div);
  });
}

// Step 6: Search Functionality
function searchPostOffice() {
  let searchTerm = document.getElementById("search-bar").value.toLowerCase();
  let filtered = allPostOffices.filter(
    (office) =>
      office.Name.toLowerCase().includes(searchTerm) ||
      office.BranchType.toLowerCase().includes(searchTerm),
  );
  renderPostOffices(filtered);
}
