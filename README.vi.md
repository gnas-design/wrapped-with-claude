# Wrapped with Claude

Claude không làm Wrapped thì mình tự Wrapped với Claude.

Mình làm skill này để ai dùng Claude Code cũng có một bản Wrapped của riêng mình. Skill đếm số liệu một năm ngay trên máy bạn, rồi xuất 9 ảnh dọc 1080 x 1920 và một video 30 giây có nhạc để đăng story. Muốn thẻ khác thì bạn tự chọn bộ thẻ của mình.

![9 thẻ Wrapped của chủ repo](examples/overview.png)

*Số trong ảnh là số thật của chủ repo, có tính thêm Amp và Antigravity. Ảnh của bạn sẽ dùng số của bạn, đếm từ Claude Code.* [English](README.md)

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

Bạn trả lời 3 câu:

1. **Bạn thích gu thiết kế gì?** Mặc định theo mẫu ở trên, hoặc tự điền.
2. **Bạn thích nhạc gì?** Mặc định là drill, hoặc tự điền thể loại hay đường dẫn tới file nhạc của bạn.
3. **Bạn muốn những thẻ nào?** Giữ 9 thẻ ở trên, để skill gợi ý theo số liệu của bạn, hoặc tự mô tả thẻ của riêng mình.

Sau đó skill đếm số liệu, chọn 8 từ bạn hay gõ và 5 vị trí hợp với bạn, hỏi bạn duyệt, rồi xuất ảnh và video vào thư mục `wrapped/`.

## Cần có

- Claude Code, và lịch sử chat còn trên máy
- Python 3.8 trở lên
- Chrome, Edge hoặc Chromium để xuất ảnh
- Muốn có video: thêm [Node 22](https://nodejs.org) trở lên và [ffmpeg](https://ffmpeg.org) (Mac: `brew install ffmpeg`)
- Có thì tốt: [GitHub CLI](https://cli.github.com) đã đăng nhập (`gh auth login`), để đếm được cả đóng góp trong repo riêng tư

## Riêng tư

- Phần đếm chạy trên máy bạn. Nếu máy có log của Codex hay Antigravity thì số phiên và token của chúng cũng được đếm. File `data.json` chỉ có con số tổng và danh sách từ hay gõ, không có nội dung chat, tên dự án hay đường dẫn. File cũng có số commit sau nửa đêm theo ngày, và số commit có AI đứng tên chung.
- Claude có đọc `data.json` để chọn từ và vị trí, giống như mọi file bạn nhờ Claude đọc.
- Khi chạy, máy có gọi ra ngoài hai chỗ: GitHub (nếu bạn đã đăng nhập `gh`) và Google Fonts để tải font chữ.
- Từ hay gõ có thể lộ tên khách hàng hay dự án. Đọc kỹ 8 từ trước khi gật.

## Hay hỏi

**Sao số của tôi ít vậy?** Claude Code tự xóa lịch sử cũ sau một thời gian. Muốn sang năm có đủ, thêm `"cleanupPeriodDays": 3650` vào `~/.claude/settings.json` từ hôm nay.

**Hóa đơn có phải tiền tôi đã trả không?** Không, nếu bạn dùng gói tháng. Đó là giá ước tính nếu trả theo API, lấy từ bảng giá trong `scripts/prices.json`.

**Tôi dùng claude.ai, không dùng Claude Code?** Chưa hỗ trợ. Skill này bắt đầu từ lịch sử của Claude Code.

**Tôi dùng cả AI khác?** Codex được đếm nếu log còn trên máy. Antigravity cũng vậy, nhưng đang thử nghiệm: định dạng của nó không được công bố và có thể đổi. AI khác thì bạn đưa số cho Claude. Mỗi AI có một dòng riêng trên hóa đơn.

**Có thêm những thẻ nào?** Bảy thẻ: các AI bạn dùng, commit ban đêm, commit có AI đứng tên chung, những thứ bạn đã làm, tường ảnh, trước và sau, mấy trên 10. Xem [references/cards.md](references/cards.md).

**Nhạc có dính bản quyền không?** Không. Nhạc có sẵn được tổng hợp từ đầu, không dùng mẫu âm thanh của ai. Nếu bạn đưa file nhạc riêng thì bạn tự lo bản quyền bài đó.

**Muốn làm năm khác?** Nhờ Claude chạy với `--year 2025`.

---

MIT. Sửa, chế lại thoải mái. Dự án cá nhân của [gnas-design](https://github.com/gnas-design), không phải sản phẩm của Anthropic.
