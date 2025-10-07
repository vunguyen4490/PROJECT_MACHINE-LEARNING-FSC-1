// Đường dẫn đến thư mục chứa các tệp model của bạn
const URL = "./my_model/";

let model, labelContainer, maxPredictions;

// Hàm khởi tạo: tải mô hình và thiết lập các thành phần cần thiết
async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    // Tải mô hình và metadata
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    // Lấy phần tử để hiển thị kết quả
    labelContainer = document.getElementById("result-container");

    // Lắng nghe sự kiện khi người dùng chọn ảnh
    const imageUpload = document.getElementById("image-upload");
    imageUpload.addEventListener("change", (e) => loadImage(e));

    console.log("Mô hình đã tải xong!");
}

// Hàm đọc và hiển thị ảnh người dùng tải lên
function loadImage(event) {
    const image = event.target.files[0];
    if (image) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const imgElement = document.getElementById("image-preview");
            imgElement.src = e.target.result;
            imgElement.onload = () => predict(imgElement);
        };
        reader.readAsDataURL(image);
    }
}

// Hàm chạy dự đoán trên ảnh
// HÀM MỚI
async function predict(imageElement) {
    const prediction = await model.predict(imageElement, false);

    // 1. Sắp xếp để tìm ra kết quả tốt nhất
    prediction.sort((a, b) => b.probability - a.probability);

    // 2. Lấy tên của kết quả tốt nhất
    const bestPrediction = prediction[0].className;

    // 3. Chuẩn bị tất cả nội dung HTML trước
    const summaryLine = `<h3>Theo hình ảnh bạn gửi thì đây là ${bestPrediction}</h3>`; // Dòng tóm tắt
    let detailLines = ""; // Danh sách chi tiết
    for (let i = 0; i < maxPredictions; i++) {
        const percent = (prediction[i].probability * 100).toFixed(1);
        detailLines += `<div>${prediction[i].className}: ${percent}%</div>`;
    }

    // 4. Cập nhật toàn bộ nội dung một lần duy nhất
    labelContainer.innerHTML = summaryLine + detailLines;
}

// Chạy hàm khởi tạo khi trang được tải xong
init();