let screenshotBase64 = "";
let paymentStartTime = null;       
let paymentStartTimeStr = "";      
let screenshotUploadTimeStr = "";  

window.onload = function() {
    let today = new Date();
    let dateString = today.toLocaleDateString('en-IN'); 
    document.getElementById("autoDate").value = dateString;
};

function processForm() {
    let name = document.getElementById("userName").value;
    let mobile = document.getElementById("userMobile").value;
    let house = document.getElementById("userHouse").value;
    let email = document.getElementById("userEmail").value;

    if(name === "" || mobile === "" || house === "" || email === "") {
        alert("Please fill in all the details correctly!");
        return; 
    }

    // ==========================================
    // LATE FEE LOGIC
    // ==========================================
    let today = new Date();
    let currentDay = today.getDate(); 
    
    // Testing ke liye yahan amount 20 kar sakte hain (e.g., let rentAmount = 20;)
    let rentAmount = 200; 
    let feeMsg = "Normal Rent: No Late Fee.";

    if (currentDay > 20) {
        rentAmount = 300; 
        feeMsg = "Late Fee Applied (After 20th): ₹100 Extra";
    } else if (currentDay > 12) {
        rentAmount = 250;
        feeMsg = "Late Fee Applied (After 12th): ₹50 Extra";
    }

    document.getElementById("totalAmount").innerText = "Total to Pay: ₹" + rentAmount;
    document.getElementById("feeMessage").innerText = feeMsg;

    // =========================================================
    // DYNAMIC LINK & QR GENERATION (Locks Amount Automatically)
    // =========================================================
    // Aapki exact nayi UPI ID aur format yahan use hua hai
    let lockedUpiString = `upi://pay?pa=9664232600-d0a2@ybl&pn=Ayush&am=${rentAmount}&cu=INR`;

    // 1. LINK SETTING
    let upiLinkElement = document.getElementById("upiLink");
    upiLinkElement.href = lockedUpiString;

    // 2. DYNAMIC QR CODE SETTING
    let dynamicQRUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(lockedUpiString)}`;
    document.getElementById("qrImage").src = dynamicQRUrl;

    document.getElementById("details-section").style.display = "none";
    document.getElementById("payment-section").style.display = "block";
}

function showQR() {
    document.getElementById("payment-choices").style.display = "none";
    document.getElementById("qr-display").style.display = "block";
    document.getElementById("upload-section").style.display = "block";
    
    paymentStartTime = new Date();
    paymentStartTimeStr = paymentStartTime.toLocaleTimeString('en-IN');
}

function showLink() {
    document.getElementById("payment-choices").style.display = "none";
    document.getElementById("link-display").style.display = "block";
    document.getElementById("upload-section").style.display = "block";
    
    paymentStartTime = new Date();
    paymentStartTimeStr = paymentStartTime.toLocaleTimeString('en-IN');
}

function goBack() {
    document.getElementById("qr-display").style.display = "none";
    document.getElementById("link-display").style.display = "none";
    document.getElementById("payment-choices").style.display = "block";
    document.getElementById("upload-section").style.display = "none";
    
    paymentStartTime = null; 
}

function unlockSubmitButton() {
    let fileInput = document.getElementById("paymentScreenshot");
    let file = fileInput.files[0];

    if (file) {
        let uploadTime = new Date();
        screenshotUploadTimeStr = uploadTime.toLocaleTimeString('en-IN');
        
        let timeDifference = (uploadTime - paymentStartTime) / (1000 * 60); 

        // 5-MINUTE SECURITY CHECK
        if (timeDifference > 5) {
            alert("⚠️ SECURITY WARNING: It has been more than 5 minutes since you opened the payment page. This screenshot is rejected. Please process a new payment.");
            fileInput.value = ""; 
            document.getElementById("paidBtn").style.display = "none";
            return; 
        }

        let reader = new FileReader();
        reader.onload = function(e) {
            let rawData = e.target.result;
            screenshotBase64 = rawData.split("base64,")[1]; 
            document.getElementById("paidBtn").style.display = "block";
        };
        reader.readAsDataURL(file);
    }
}

function markAsPaid() {
    let btn = document.getElementById("paidBtn");
    btn.innerText = "Processing Details... Please wait";
    btn.disabled = true;

    let payload = {
        name: document.getElementById("userName").value,
        mobile: document.getElementById("userMobile").value,
        email: document.getElementById("userEmail").value,
        house: document.getElementById("userHouse").value,
        date: document.getElementById("autoDate").value,
        amount: document.getElementById("totalAmount").innerText,
        paymentStartTimeStr: paymentStartTimeStr,
        screenshotUploadTimeStr: screenshotUploadTimeStr,
        imageBase64: screenshotBase64
    };

    // ==================================================
    // IMPORTANT: YAHAN APNA GOOGLE SCRIPT URL DAALEIN
    // ==================================================
    let scriptURL = "YOUR_GOOGLE_SCRIPT_URL_HERE"; 

    fetch(scriptURL, {
        method: "POST",
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        if(data.status === "Success") {
            document.getElementById("payment-section").style.display = "none";
            document.getElementById("success-message").style.display = "block";
        } else {
            alert("⚠️ Something went wrong on the server. Please try again.");
            btn.innerText = "I Have Paid & Submitted (✔)";
            btn.disabled = false;
        }
    })
    .catch(error => {
        alert("⚠️ Network Error! Please check your internet connection and Google Script Permissions.");
        btn.innerText = "I Have Paid & Submitted (✔)";
        btn.disabled = false;
    });
}