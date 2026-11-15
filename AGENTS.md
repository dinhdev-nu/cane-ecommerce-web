<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Cane project structure

Khi thêm, sửa, refactor hoặc review code trong repo này, đọc và áp dụng skill
[`cane-repo-structure`](.agents/skills/cane-repo-structure/SKILL.md), cùng
[cấu trúc tham chiếu](.agents/skills/cane-repo-structure/references/repo-structure.md).

Ưu tiên đặt code đúng file/thư mục theo mục đích và tách các trách nhiệm độc lập;
không gom cả màn hình, nghiệp vụ, API, state và animation vào một file.
Cấu trúc tham chiếu được phép mở rộng hoặc điều chỉnh khi công việc thực tế cần.
Chỉ tạo file/thư mục cần dùng và cập nhật hướng dẫn khi thay đổi kiến trúc có ý nghĩa.

## WP02 — phạm vi giao diện và nhánh

Theo chỉ dẫn chủ dự án ngày 14/11/2026, giữ giao diện, design token, asset, CSS và
motion hiện tại của project FE. Tài liệu UI trong `cane-mvp` là tham khảo chức năng;
không dựng lại giao diện theo mockup cũ. Kiến trúc/nghiệp vụ/API vẫn theo hợp đồng
hiện hành. Dùng một nhánh `wp02-catalog-storefront-cart` xuyên suốt WP02, không tạo
nhánh theo từng task. Hỏi chủ dự án khi có yêu cầu chưa rõ/mâu thuẫn, lựa chọn ảnh
hưởng hành vi sản phẩm hoặc thiếu quyền; không suy ra dữ liệu mở bán từ artwork.

Ngày 14/11/2026, chủ dự án đã chốt bộ tên/quy cách chín SKU theo bảng trong
`cane-mvp/docs/pm/wp02-01-02-execution.md`: dùng các giá trị đã chốt, không giữ null.
Ly 500 ml là dung tích ly phục vụ có đá, không là 500 ml nước mía nguyên chất.
