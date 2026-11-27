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

## Bảo trì giao diện và catalog

Khi sửa storefront, lấy giao diện, design token, asset, CSS và motion đã nghiệm thu của FE làm mốc đối chiếu. Tra hợp đồng trong `cane-mvp` cho hành vi và API. Hỏi chủ dự án khi thay đổi ảnh hưởng hành vi sản phẩm hoặc yêu cầu còn mâu thuẫn.

Tên và quy cách của chín SKU đã được chủ dự án chốt. Ly 500 ml là dung tích ly phục vụ có đá. Khi sửa catalog, đối chiếu [quyết định về chín SKU](../cane-mvp/evidence/wp02/wp02-01-02-execution.md) và dữ liệu BE trước khi cập nhật FE.
