<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Cấu trúc frontend

Đọc [tài liệu cấu trúc dự án](docs/project-structure.md) trước khi thêm, sửa, refactor hoặc review code. Cập nhật tài liệu khi thay đổi ranh giới hoặc trách nhiệm của module.

- Storefront và Admin có root layout, provider, CSS và font riêng. Route ghép màn hình, feature sở hữu nghiệp vụ và module dùng chung giữ logic trung tính. Tách các trách nhiệm độc lập vào vị trí có sẵn phù hợp.
- Khi sửa Storefront, đối chiếu giao diện, token, asset, CSS và motion đã nghiệm thu. Tra hợp đồng trong `cane-mvp` cho hành vi và API. Hỏi chủ dự án khi thay đổi ảnh hưởng hành vi sản phẩm hoặc yêu cầu còn mâu thuẫn.
- Khi sửa catalog, đối chiếu dữ liệu BE và [quyết định về chín SKU](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/evidence/wp02/wp02-01-02-execution.md). Quy cách ly 500 ml là dung tích ly phục vụ có đá.
