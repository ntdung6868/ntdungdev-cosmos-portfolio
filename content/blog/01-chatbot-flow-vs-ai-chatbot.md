---
title: "Chatbot Flow (Scripted) vs AI Chatbot: Khác gì? Cái nào đáng tiền cho doanh nghiệp?"
slug: chatbot-flow-vs-ai-chatbot
description: "So sánh chi tiết 7 tiêu chí giữa chatbot scripted (Manychat, Chatfuel) và AI chatbot (GPT, Gemini). Khi nào dùng gì, chi phí bao nhiêu, setup mất bao lâu."
keywords: chatbot flow, chatbot scripted, AI chatbot, manychat, chatfuel, so sánh chatbot, chatbot messenger
category: Kiến thức
tags: [chatbot, AI chatbot, scripted bot, messenger, so sánh]
featured_image: blog/01-flow-vs-ai.jpg
read_time: 7
author: ntdungdev
---

# Chatbot Flow (Scripted) vs AI Chatbot: Khác gì? Cái nào đáng tiền cho doanh nghiệp?

Thị trường chatbot hiện có **2 loại chính** mà nhiều doanh nghiệp nhầm lẫn: **chatbot scripted** (còn gọi là flow bot, rule-based) và **AI chatbot** (dùng LLM như GPT, Gemini, Claude).

Cả 2 đều được gọi là "chatbot", nhưng cách hoạt động, chi phí, khả năng **khác nhau một trời một vực**. Chọn sai = tốn tiền mà không ra kết quả.

Bài viết này giúp bạn hiểu sự khác biệt và ra quyết định đúng cho doanh nghiệp mình.

## Chatbot Scripted (Flow Bot) — Cách hoạt động

Chatbot scripted hoạt động theo **luồng định sẵn (flow)**. Bạn vẽ sơ đồ trước:

```
Khách: "Xin chào"
  → Bot trả: "Chào bạn, bạn cần gì?" + 3 nút
      [1] Xem sản phẩm
      [2] Báo giá
      [3] Liên hệ
Khách click [2] → Bot hỏi: "Bạn quan tâm sản phẩm nào?"
  + 4 nút sản phẩm A/B/C/D
...
```

Nền tảng phổ biến ở Việt Nam:
- **Manychat** (Facebook Messenger)
- **Chatfuel** (Messenger)
- **Botstar** (Vietnam startup)
- **Tawk.to** bot builder
- **Zalo OA** flow builder mặc định

### Ưu điểm
- **Setup nhanh** cho case đơn giản (FAQ cố định, form thu lead)
- **Không tốn token AI** — chi phí vận hành gần như 0
- **Dự đoán được** — bot luôn trả đúng câu đã viết
- Giá rẻ (Manychat free plan hoặc $15/tháng)

### Nhược điểm
- **Không hiểu ngôn ngữ tự nhiên** — khách gõ "ae oi" hoặc sai chính tả bot sẽ "không hiểu"
- **Cứng nhắc** — khách chỉ có thể click nút, không thể hỏi câu phức tạp
- **Setup tốn thời gian** — mỗi nhánh flow phải viết tay, shop 500 sản phẩm = 500 flow
- **Không học được** — đổi sản phẩm/chính sách phải update flow thủ công
- Khách **bực khi** click sai → lạc vào nhánh không có đường ra

## AI Chatbot (LLM-based) — Cách hoạt động

AI chatbot dùng **Large Language Model (LLM)** như GPT-4, Gemini, Claude. Cơ chế khác hoàn toàn:

```
Khách: "Mua son đỏ tặng em gái được không?"
  → AI hiểu ý (intent: mua quà tặng, sản phẩm: son đỏ)
  → AI tra Knowledge Base (RAG): shop có 5 loại son đỏ, giá 150k-350k
  → AI trả lời tự nhiên: "Dạ mua làm quà rất ý nghĩa! Em gợi ý 3 mẫu son đỏ bán chạy nhất:
    - Son Lipstick XYZ: 180k, tone cam đỏ dễ thương
    - Son MAC ABC: 350k, đỏ classic sang trọng
    - ...
    Anh/chị đang tìm kiểu trang điểm nào ạ?"
```

Stack công nghệ:
- **LLM**: OpenAI GPT-4o, Google Gemini, Anthropic Claude
- **RAG** (Knowledge Base): Qdrant, Pinecone, Weaviate
- **Workflow engine**: n8n, Make.com, Zapier
- **Integration**: WordPress plugin, Facebook SDK, Zalo API

### Ưu điểm
- **Hiểu ngôn ngữ tự nhiên** — khách gõ thế nào bot cũng hiểu
- **Tư vấn thông minh** — gợi ý theo ngữ cảnh, hỏi lại nếu thiếu thông tin
- **Học theo data** — update sản phẩm → bot tự biết, không cần rewrite flow
- **Multi-intent** — khách hỏi 3 câu trong 1 tin, bot xử lý cả 3
- **Personalization** — nhớ lịch sử, adjust tone

### Nhược điểm
- **Chi phí token AI** — 100k-2tr/tháng tùy traffic
- **Cần knowledge base** — phải cung cấp data sản phẩm/chính sách cho bot
- **Có thể hallucinate** — nếu không setup đúng, bot sẽ đoán bừa (ví dụ báo sai giá)
- **Setup phức tạp hơn** — cần dev hoặc agency

## Bảng so sánh 7 tiêu chí

| Tiêu chí | Chatbot Scripted | AI Chatbot |
|---|---|---|
| **Hiểu câu hỏi tự do** | ❌ Chỉ click nút | ✅ Hiểu mọi cách diễn đạt |
| **Setup ban đầu** | 1-2 tuần vẽ flow | 3-7 ngày setup |
| **Cập nhật nội dung** | Phải sửa flow thủ công | Tự học từ data |
| **Đa ngôn ngữ** | Mỗi ngôn ngữ 1 flow | Native 50+ ngôn ngữ |
| **Multi-turn (nhiều lượt)** | Chỉ theo flow cứng | Nhớ context, adapt |
| **Đọc ảnh/bản vẽ** | ❌ Không | ✅ Có (với Vision AI) |
| **Chi phí vận hành** | ~0đ (plan free/rẻ) | 100k-2tr/tháng |
| **Tùy biến** | Giới hạn theo template | Không giới hạn |

## Khi nào nên dùng Chatbot Scripted?

**Phù hợp nếu**:
- Shop nhỏ, dưới 50 SKU
- Khách hay hỏi 10-20 câu giống nhau (FAQ cố định)
- Không có ngân sách cho AI token
- Không cần hiểu ngôn ngữ phức tạp (ví dụ: đặt lịch cắt tóc với 5 dịch vụ cố định)

**Ví dụ thực tế**:
- Tiệm cà phê: "Xem menu / Đặt chỗ / Liên hệ"
- Salon tóc: "Đặt lịch theo dịch vụ A/B/C"
- Clinic: "Đặt khám chuyên khoa X/Y/Z"

## Khi nào nên dùng AI Chatbot?

**Phù hợp nếu**:
- Nhiều sản phẩm/dịch vụ (50+)
- Khách hay hỏi câu phức tạp, đa dạng
- Cần tư vấn (không chỉ trả lời)
- Muốn chốt đơn tự động, không chỉ chuyển cho nhân viên
- Cần đa kênh (web + FB + Zalo) thống nhất

**Ví dụ thực tế**:
- Shop mỹ phẩm 500 SKU: AI tư vấn theo loại da, tông màu
- Trung tâm tiếng Anh: AI tư vấn khoá phù hợp level khách
- Showroom nội thất: AI tư vấn theo diện tích, phong cách
- Agency quảng cáo (case QCV): AI tính giá bảng hiệu theo thông số

## So sánh chi phí thực tế (6 tháng)

### Shop mỹ phẩm 10k follower, 200 SKU, 500 inbox/tháng

**Chatbot Scripted (Manychat)**:
- Tháng 1: Setup flow (1 tuần): 3-5tr
- Tháng 2-6: $15/tháng × 5 = ~2tr
- **Tổng 6 tháng**: ~5-7tr
- **Kết quả**: Xử lý 40% FAQ cơ bản, nhân viên vẫn phải can thiệp 60%

**AI Chatbot (custom)**:
- Tháng 1: Setup (6-7 ngày): 15-20tr
- Tháng 2-6: Token AI ~300k/tháng × 5 = 1.5tr
- **Tổng 6 tháng**: ~17-22tr
- **Kết quả**: Xử lý 80% inbox, nhân viên chỉ gọi lại khách đã qualify

**ROI**: Với shop bán 100 đơn/tháng × 500k/đơn = 50tr doanh thu, AI chatbot tăng 20% conversion = +10tr/tháng. Hoàn vốn trong 2-3 tháng.

## Hybrid approach: Kết hợp cả 2?

Một số doanh nghiệp dùng **hybrid**:
- AI xử lý tư vấn + chốt đơn (80% use case)
- Flow scripted cho các tác vụ cố định: tra cứu đơn hàng, cancel đơn

Đây là approach tốt nhưng phức tạp hơn — cần team dev lành nghề.

## Kết luận

| Tình huống | Khuyến nghị |
|---|---|
| Shop nhỏ, dưới 30 SKU, FAQ ít | Chatbot Scripted |
| Shop vừa, 50-500 SKU, cần tư vấn | **AI Chatbot** |
| Doanh nghiệp, 500+ SKU, đa kênh | **AI Chatbot custom** |
| Đặt lịch đơn giản (clinic, salon) | Chatbot Scripted |
| Báo giá phức tạp (thiết kế, xây dựng) | **AI Chatbot** |

Nếu bạn đang ở ngưỡng cửa **"flow không đủ, AI quá phức tạp"** — đó là signal để upgrade lên AI. Scripted sẽ không scale được khi business grow.

---

## Cần tư vấn chọn đúng giải pháp?

Chúng tôi làm **AI chatbot custom** cho doanh nghiệp Việt, tích hợp Website, Facebook, Zalo trong **6-7 ngày**. Giá từ **5 triệu**.

[👉 Xem demo trực tiếp](/#demo) · [📞 Gọi 0373 527 362](tel:0373527362) · [📧 Liên hệ tư vấn](/#contact)

**Đảm bảo hoàn tiền 7 ngày** nếu không hài lòng.
