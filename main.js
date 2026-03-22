let cardInserted = false;

// USERS
let users = [
  { name: "Selam Desta", pin: "1216", balance: 5000, history: [] },
  { name: "Abebe Kebede", pin: "1987", balance: 10000, history: [] }
];

let currentUser = null;
let attempts = 0;
let locked = false;
let prevScreen = null;

// INSERT CARD
document.getElementById("startBtn").onclick = () => {
  cardInserted = true;
  show("pinScreen");
};

// SCREEN SWITCH FUNCTION
function show(id){
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  prevScreen = id;
}

// BACK BUTTON
function goBack(){
  if(prevScreen === "depositScreen" || prevScreen === "withdrawScreen" || prevScreen === "borrowScreen"){
    show("menuScreen");
  } else if(prevScreen === "pinScreen"){
    show("startScreen");
  } else {
    show("menuScreen");
  }
}

// GENERIC KEYPAD SETUP
function setupKeypad(id,input,callback){
  let k = document.getElementById(id);
  let i = document.getElementById(input);

  k.innerHTML = `
    <button>1</button><button>2</button><button>3</button>
    <button>4</button><button>5</button><button>6</button>
    <button>7</button><button>8</button><button>9</button>
    <button>C</button><button>0</button><button>OK</button>
  `;

  k.addEventListener("click", e=>{
    if(e.target.tagName!=="BUTTON") return;
    let v = e.target.innerText;
    if(v==="C") i.value="";
    else if(v==="OK") callback(i.value);
    else i.value += v;
  });
}

// PIN ENTRY LOGIC
setupKeypad("pinKeypad","pinInput",(val)=>{
  if(!cardInserted){
    alert("Please insert your ATM card first!");
    return;
  }
  if(locked){
    document.getElementById("pinMsg").innerText = "ATM locked. Wait 2 minutes.";
    return;
  }

  currentUser = users.find(user => user.pin === val);

  if(currentUser){
    attempts = 0;
    show("menuScreen");
    document.getElementById("menuTitle").innerText =
      "Welcome, " + currentUser.name;
  } else {
    attempts++;
    document.getElementById("pinMsg").innerText =
      "Wrong PIN (" + attempts + "/3)";
    if(attempts >= 3){
      locked = true;
      document.getElementById("pinMsg").innerText =
        "Too many attempts. Locked for 2 minutes.";
      setTimeout(()=>{
        locked = false;
        attempts = 0;
        document.getElementById("pinMsg").innerText = "Try again.";
      }, 120000);
    }
  }

  document.getElementById("pinInput").value="";
});

// MENU FUNCTIONS
function checkBalance(){
  document.getElementById("output").innerText =
    "Balance: " + currentUser.balance;
}

function showHistory(){
  document.getElementById("output").innerHTML =
    currentUser.history.length ? currentUser.history.join("<br>") : "No transactions";
}

// EXIT FUNCTION WITH RESET
function exitATM(){
  document.getElementById("output").innerText = "";
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));

  const thankScreen = document.createElement("div");
  thankScreen.className = "screen active thank-you";
  thankScreen.innerHTML = `<h2>Thank you for using LCCS Bank</h2>
                           <p>Please take your ATM card</p>`;
  document.querySelector(".atm").appendChild(thankScreen);

  setTimeout(() => {
    thankScreen.remove();
    cardInserted = false;
    currentUser = null;
    attempts = 0;
    locked = false;

    show("startScreen");
    document.getElementById("pinMsg").innerText = "";
    document.getElementById("pinInput").value = "";
    document.getElementById("depositInput").value = "";
    document.getElementById("withdrawInput").value = "";
    document.getElementById("borrowInput").value = "";
    document.getElementById("output").innerText = "";
  }, 5000);
}

// TRANSACTIONS
setupKeypad("depositKeypad","depositInput",(v)=>{
  let amt = Number(v);
  if(isNaN(amt) || amt <= 0) { alert("Invalid amount"); return; }
  currentUser.balance += amt;
  currentUser.history.push("Deposit +" + amt);
  show("menuScreen");
});

setupKeypad("withdrawKeypad","withdrawInput",(v)=>{
  let amt = Number(v);
  if(isNaN(amt) || amt <= 0) { alert("Invalid amount"); return; }
  if(amt > currentUser.balance){ alert("Not enough money"); return; }
  currentUser.balance -= amt;
  currentUser.history.push("Withdraw -" + amt);
  show("menuScreen");
});

setupKeypad("borrowKeypad","borrowInput",(v)=>{
  let amt = Number(v);
  if(isNaN(amt) || amt <= 0) { alert("Invalid amount"); return; }
  currentUser.balance += amt;
  currentUser.history.push("Borrow +" + amt);
  show("menuScreen");
});