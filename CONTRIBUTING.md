# Contributing to Cane Ecommerce

Contributions to the storefront, Admin, tests and documentation are welcome.
See the [Vietnamese README](README.md) or [English README](README.en.md) for setup and test commands.

## Before you start

- Search existing issues and pull requests. For a large feature or a change to business rules, open an issue to agree on scope first.
- Read the [project structure](docs/project-structure.md) and [system contracts](https://github.com/dinhdev-nu/cane-ecommerce-docs/blob/main/docs/README.md). Cane-MVP documentation requires GitHub access; if you cannot open it, ask the maintainer which contracts apply to your change.
- Report vulnerabilities through [SECURITY.md](SECURITY.md).
- Be respectful, give constructive feedback and protect other people's privacy.

## Make a change

1. Fork the repository and create a focused branch from `main`.
2. Use the pinned Node.js and pnpm versions. Keep the lockfile and dependency patches intact.
3. Keep storefront and Admin responsibilities separate. Match the existing design and accessibility behavior; add meaningful tests when behavior changes.
4. Run the relevant [checks](README.en.md#contributing). For documentation changes, check formatting, links and rendering. For UI changes, check desktop and mobile, including keyboard navigation and reduced motion.
5. Open a pull request with the problem, change and validation results. Include screenshots or recordings for UI changes and explain any checks you could not run.

Use your own local test environment for tests that create or update data. Never commit `.env.local`, credentials, order access links, customer data or test artifacts. Keep README media in `docs/asset/readme/`; application assets belong in `public/`.

## Rights and review

Submit only work you have permission to contribute. Contributions to project-owned code and documentation use the [MIT license](LICENSE); retain the applicable notices described in the [license scope](README.en.md#license-scope). Do not relicense designs, fonts or dependency code as MIT.

Maintainers may request changes before merging. This project does not promise a response time or a release date for a contribution.

## Tiếng Việt

Fork repo, tạo nhánh từ `main`, sửa theo phạm vi đã thống nhất rồi mở PR kèm kết quả kiểm tra. Dùng đúng phiên bản công cụ, giữ ranh giới Cửa hàng/Admin và chỉ gửi nội dung bạn có quyền đóng góp. Tra [README tiếng Việt](README.md) để chạy và kiểm thử; thay đổi lớn cần trao đổi qua Issue trước, lỗ hổng cần theo [kênh bảo mật](SECURITY.md).
