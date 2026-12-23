# Wrapped with Claude

Claude không làm Wrapped thì mình tự Wrapped với Claude.

Đây là một skill cho Claude Code. Claude tự đếm số liệu một năm ngay trên máy bạn rồi dựng 9 ảnh dọc 1080 x 1920 để đăng story.

![9 thẻ Wrapped của chủ repo](examples/overview.png)

*Số trong ảnh là số thật của chủ repo, có tính thêm Amp và Antigravity. Ảnh của bạn sẽ dùng số của bạn, đếm từ Claude Code.* [English](README.en.md)

## Cài

Mở Terminal, dán một dòng:

```bash
git clone https://github.com/gnas-design/wrapped-with-claude ~/.claude/skills/wrapped-with-claude
```

Windows (PowerShell):

```powershell
git clone https://github.com/gnas-design/wrapped-with-claude "$HOME\.claude\skills\wrapped-with-claude"
```

## Dùng

Mở một phiên Claude Code mới, gõ:

```
/wrapped-with-claude
```

Claude đếm số liệu, chọn 8 từ bạn hay gõ và 5 vị trí hợp với bạn, hỏi bạn duyệt, rồi xuất ảnh vào thư mục `wrapped/`.

## Cần có

- Claude Code, và lịch sử chat còn trên máy
- Python 3.8 trở lên
- Chrome, Edge hoặc Chromium để xuất ảnh
- Có thì tốt: [GitHub CLI](https://cli.github.com) đã đăng nhập (`gh auth login`), để đếm được cả đóng góp trong repo riêng tư

## Riêng tư

- Phần đếm chạy trên máy bạn. File `data.json` chỉ có con số tổng và danh sách từ hay gõ, không có nội dung chat, tên dự án hay đường dẫn.
- Claude có đọc `data.json` để chọn từ và vị trí, giống như mọi file bạn nhờ Claude đọc.
- Khi chạy, máy có gọi ra ngoài hai chỗ: GitHub (nếu bạn đã đăng nhập `gh`) và Google Fonts để tải font chữ.
- Từ hay gõ có thể lộ tên khách hàng hay dự án. Đọc kỹ 8 từ trước khi gật.

## Hay hỏi

**Sao số của tôi ít vậy?** Claude Code tự xóa lịch sử cũ sau một thời gian. Muốn sang năm có đủ, thêm `"cleanupPeriodDays": 3650` vào `~/.claude/settings.json` từ hôm nay.

**Hóa đơn có phải tiền tôi đã trả không?** Không, nếu bạn dùng gói tháng. Đó là giá ước tính nếu trả theo API, lấy từ bảng giá trong `scripts/prices.json`.

**Tôi dùng claude.ai, không dùng Claude Code?** Chưa hỗ trợ. Skill này chỉ đọc được lịch sử của Claude Code.

**Muốn làm năm khác?** Nhờ Claude chạy với `--year 2025`.

---

MIT. Sửa, chế lại thoải mái. Dự án cá nhân, không phải sản phẩm của Anthropic.
