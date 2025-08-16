let model, maxPredictions;

// Load Teachable Machine model
async function loadModel() {
    const modelURL = "model/model.json";
    const metadataURL = "model/metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();
}

window.addEventListener("DOMContentLoaded", async () => {
    await loadModel();

    const uploadBtn = document.getElementById("uploadBtn");
    const cameraBtn = document.getElementById("cameraBtn");
    const uploadBox = document.querySelector(".upload-box");
    const webcam = document.getElementById("webcam");
    const canvas = document.getElementById("canvas");

    // --- Upload Image ---
    uploadBtn.addEventListener("click", () => {
        const fileInput = document.createElement("input");
        fileInput.type = "file";
        fileInput.accept = "image/*";
        fileInput.onchange = async (event) => {
            const file = event.target.files[0];
            if (file) {
                const image = new Image();
                image.src = URL.createObjectURL(file);
                image.onload = async () => {
                    uploadBox.innerHTML = "";
                    uploadBox.appendChild(image);
                    image.style.maxWidth = "100%";
                    image.style.borderRadius = "10px";
                    image.style.marginBottom = "10px";

                    const prediction = await model.predict(image);
                    displayResult(prediction, uploadBox);
                };
            }
        };
        fileInput.click();
    });

    // --- Take Picture ---
    cameraBtn.addEventListener("click", async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        webcam.srcObject = stream;
        webcam.style.display = "block";

        const snapButton = document.createElement("button");
        snapButton.textContent = "📸 Capture";
        snapButton.className = "btn-secondary";
        snapButton.style.marginTop = "10px";

        uploadBox.innerHTML = "";
        uploadBox.appendChild(webcam);
        uploadBox.appendChild(snapButton);

        snapButton.onclick = async () => {
            canvas.width = webcam.videoWidth;
            canvas.height = webcam.videoHeight;
            canvas.getContext("2d").drawImage(webcam, 0, 0);
            const imageData = canvas.toDataURL("image/png");

            const image = new Image();
            image.src = imageData;
            image.onload = async () => {
                uploadBox.innerHTML = "";
                uploadBox.appendChild(image);
                image.style.maxWidth = "100%";
                image.style.borderRadius = "10px";

                const prediction = await model.predict(image);
                displayResult(prediction, uploadBox);
            };

            stream.getTracks().forEach(track => track.stop());
            webcam.style.display = "none";
        };
    });
});

// --- Show prediction result ---
function displayResult(predictions, container) {
    const resultDiv = document.createElement("div");
    resultDiv.style.marginTop = "10px";
    resultDiv.style.padding = "10px";
    resultDiv.style.borderTop = "1px solid #ccc";

    predictions.forEach((p) => {
        const line = document.createElement("p");
        line.textContent = `${p.className}: ${(p.probability * 100).toFixed(2)}%`;
        resultDiv.appendChild(line);
    });

    const topPrediction = predictions.reduce((a, b) => a.probability > b.probability ? a : b);
    const status = document.createElement("h3");
    status.style.color = topPrediction.className.toLowerCase().includes("no") ? "red" : "green";
    if (topPrediction.className.toLowerCase() === "helmet") {
        status.textContent = "✅ Helmet Detected";
        status.style.color = "green";
    } else {
        status.textContent = "❌ No Helmet Detected";
        status.style.color = "red";
    }

    resultDiv.appendChild(status);
    container.appendChild(resultDiv);
}
