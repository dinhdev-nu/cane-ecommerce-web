# WP06 — Dashboard

Nguồn: `../cane-mvp/docs/pm/wp06-implementation-plan.md`, API/processing và
Dashboard design hiện hành. Xem [hồ sơ thực hiện và kiểm WP06](../../cane-mvp/evidence/wp06/wp06-execution.md).
Next.js và eslint-config-next khóa **16.4.5** theo CR-013; không thay stack còn lại.

## Cấu trúc và thiết kế

`src/app/(admin)/layout.tsx` sở hữu document, Inter, theme, metadata noindex và
AdminProvider; `(protected)` ghép SSR guard UX + shell. `/admin` chuyển Đơn hàng;
ba route nghiệp vụ là `/admin/orders`, `/admin/stock`, `/admin/settings`, thêm
`/admin/login`. Đối soát/receipt/refund nằm trong Đơn hàng, không có route thứ tư.
Storefront giữ root/style/provider riêng; không import token/CSS/motion/feature
storefront vào admin. Chuyển giữa hai root là document navigation.

Figma file `qXI0HYHbujoHSgxUrLTLq0`, page Warehouse `780:2636`. Đã đọc context và
đối chiếu trên Chrome của chủ dự án; không sửa file Figma. Các nguồn chính:

| Thành phần                          | Node                                                 |
| ----------------------------------- | ---------------------------------------------------- |
| Board / kho / settings              | 909:6515 / 909:6875 / 909:7439                       |
| Login / detail / filter             | 910:8266 / 910:8856 / 945:8993                       |
| Cash / bank / intake / receipt      | 910:12836 / 910:10294 / 910:10902 / 910:9853         |
| Close issue / refund / resend       | 910:11447 / 910:12418 / 910:11988                    |
| Payments table / outside-board list | 945:8629 / 945:10027                                 |
| Stock adjust / price / ledger       | 910:13274 / 910:9426 / 909:7150                      |
| Năm nhóm settings                   | 910:7602 / 910:7725 / 910:7861 / 910:7990 / 910:8112 |

Theme chuẩn hóa theo style Inter/nền sáng/card trắng/header và dock pill của Figma;
token giữa frame chưa đồng bộ nên dùng theme admin riêng. Responsive theo chấp
thuận: board4→2→1 cột, mobile có tab tiến độ và total, dialog/drawer cuộn theo
viewport, table cuộn trong wrapper, safe area/reduced-motion. Không dùng giá/tồn/
ngân hàng hoặc trạng thái mâu thuẫn trong artwork làm dữ liệu thật.

35 SVG Figma gốc tại `public/svg/admin`, hash/root dimensions/provenance ở
`docs/design/admin-assets.json`. Kích thước lẻ/cropped được giữ bằng CSS; không
co mọi icon về một ô vuông. `scripts/design/check-storefront-assets.mjs` kiểm cả
manifest admin riêng và manifest storefront bất biến. Ảnh sản phẩm dùng lại asset
local đã duyệt; config admin chỉ ánh xạ chín SKU, không suy giá/tồn từ config.

## State, dữ liệu và phục hồi

- `providers/admin` tạo QueryClient/client theo cây, không singleton/persist PII.
  SQL `/me` quyết định role/flag hiện hành; guard server chỉ UX. Poll visible15s,
  pageshow từ bfcache recheck; 401/đổi quyền xóa cache/form/preview/discovery và
  abort in-flight cả giai đoạn parse body. Không tự replay sau đăng nhập lại.
- HTTP client same-origin cookie/no-store, CSRF bootstrap `/me` kể cả401, timeout12s;
  finite trusted rewrites trong next.config, không open proxy. Error chỉ giữ code,
  requestId/fieldErrors/currentStockQty/Retry-After hợp lệ, không raw response.
  Secure/HttpOnly/Lax/Path cookie do BE cấp được giữ; production cần HTTPS.
- Board bốn query/page/count; search+sáu filter, outside-board table theo Figma.
  Preview viewport queue concurrency3/cache240 projection tên+số lượng, ưu tiên
  drawer, dedup/abort/generation. Detail mới trước mỗi mutation. Owner failure
  summary lấy global, phân biệt pending/error với 0; không thao tác mở lại outbox.
- POST intent bất biến key/body, mutex chống double-click. Unknown khóa sửa/đóng,
  retry thủ công cùng intent hoặc GET/mở hiện trạng để kiểm; không ghi unknown là
  thành công. 409 yêu cầu readback và quyết định mới. PATCH/PUT unknown phải đọc
  lại trước ghi tiếp; settings có so sánh requested/current rõ ràng.
- Bank intake/resolve đọc mới đơn đích; đổi UUID xóa preview **và** xác nhận;
  response cũ bị bỏ. Không suy tài khoản khi bankInstructions=null. Principal
  proof đọc GET payments?orderId qua các trang đến đúng ID summary; không có API
  GET payment/:id giả. Operator chỉ được summary/quyền đã cấp, không GET settings.
- Settings năm nhóm chỉ PUT `{values: các khóa đổi}`, giữ full object/array/false/
  0/null. Dirty navigation/back/logout/close có xác nhận; native dialog giữ focus/
  Escape, help có outside/Escape/refocus. Feedback hiển thị cả trong modal vì các
  sibling của native dialog bị inert. Không lưu cookie/CSRF/link vào browser storage.
- Form giá còn thay đổi chưa lưu thì khóa hai nút sang kho/lịch sử; lưu hoặc đóng
  với xác nhận bỏ thay đổi trước khi chuyển, tránh mất dữ liệu đang nhập.

## Kiểm local

Đặt artifact ngoài repo **trước** chạy. Dùng môi trường dev có kiểm soát, schema/
settings mock hợp lệ, chín SKU và stock đủ; tạo riêng staff mock Owner/Operator
qua CLI staff thật. Không đặt password vào test/source/CLI argument hoặc report.
Private JSON `E2E_ADMIN_INPUTS` gồm ba khóa owner/operator/password, chỉ helper đọc.

1. Cài frozen lockfile, lint/type/format/unit/assets và catalog đúng pin. Build với
   CANE_API_UPSTREAM tin cậy, API PUBLIC_ORIGIN trùng FE, rồi start production.
   Dừng đúng FE trước rebuild; không đo trên source/build khác nhau.
2. `E2E_BASE_URL=http://localhost:3101`, `E2E_REAL_API=1`, E2E_ADMIN_INPUTS là private
   file ngoài repo, E2E_ARTIFACTS_DIR là thư mục ngoài repo. Chạy `pnpm exec playwright
test --project=admin-desktop --project=admin-mobile`. Hai project dùng Chrome
   riêng headless, không profile người dùng, trace tắt để tránh cookie/password.
3. Ca phút chỉ desktop, opt-in `E2E_ADMIN_WORKER=1` và worker SMTP capture/Telegram
   mock đã bật. Test đổi bank_hold_min=1 qua UI, tạo đơn rồi restore setting trong
   finally, chờ source thật và kiểm đơn/tồn không đổi. Skip mobile này là có chủ đích.
4. `real-api`, `money-returns`, `auxiliary-reminder`, `stock-settings` dùng API thật.
   `absolute-writes` bỏ response sau khi PUT/PATCH đã commit thật, kiểm readback và
   restore cấu hình/giá; không thay response nghiệp vụ thành công giả.
   `recovery` có lỗi transport sau commit thật; hai ca conflict/role-change mô phỏng
   response được ghi rõ, không dùng chúng thay kiểm BE quyền/race thật.
5. Bỏ E2E_REAL_API/worker/inputs khi chạy storefront desktop/mobile. Memory chạy
   riêng, một worker và không browser test khác; giữ ngân sách hiện có. Không coi
   real opt-in skip là pass; không đổi CI để giả đã có môi trường tích hợp admin.

Test restock tạo ledger +50 có note WP06 MOCK, không seed/ghi đè tồn cũ. Các đơn,
khoản thu và audit mock giữ lại để đối chiếu. Sau kiểm restore settings, dừng đúng
API/worker/FE và browser của phiên; giữ PG/Redis/Mailpit và dữ liệu demo. HTTPS,
Safari/Firefox/thiết bị thật, staging/provider và demo/chấp nhận Owner còn gate riêng.

Cuối phiên WP06 đã dừng API/worker/FE và đóng tab Figma, giữ DB/Redis/Mailpit/demo.
Operator fixture đã bị vô hiệu qua CLI; Owner fixture giữ active vì guard Owner
cuối từ chối vô hiệu (SQL xác nhận chỉ còn một Owner active). Không vượt guard.
Private inputs cũ không có nghĩa cả hai tài khoản còn đăng nhập được; kiểm trạng
thái và bật lại Operator fixture bằng CLI thật khi được giao chạy ma trận tiếp.

## Audit và khắc phục — 17/11/2026

Audit ban đầu phát hiện form set tồn lấy expectedStockQty từ live query và form
hoàn khoản phụ vẫn mở dù GET mới trả refunded. Đây là A01/P1 và A02/P2 trong hồ sơ
[audit WP06](../../cane-mvp/evidence/wp06/wp06-code-audit.md#audit-read-only).
Test worker có A03/P3: export dùng paymentDueAt thay vì paymentReminderAt.
Theo yêu cầu sửa tiếp theo, cả ba đã được xử lý và xác minh local:

- Form kho nhận bản sao SKU từ GET thành công lúc mở. Refetch nền vẫn cập nhật
  bảng nhưng không đổi baseline form; readback sau conflict đóng form, mở lại mới
  nhận baseline mới. Nhãn “Lúc mở form” giải thích đúng dữ liệu đang xem.
- Trước hoàn/đối soát, dùng chính receipt mới đọc và điều kiện hiện hành; receipt
  refunded giữ chi tiết chỉ đọc/chứng từ hiện tại, không mở form hướng dẫn hoàn.
  Khoản chính còn phải khớp principal ID và canRefund của đơn vừa đọc.
- Artifact worker xuất paymentReminderAt và assert timestamp trước ghi.

Hai regression bắt đúng lỗi trên build trước sửa (2 fail có chủ đích). Sau sửa,
lint/typecheck/build/format file đổi đạt, 127 unit pass; 28 ca liên quan desktop/
mobile pass và ca worker phút desktop pass riêng. Không cộng lượt này vào tổng
ca cũ. Recovery stock mô phỏng GET100→95 và POST409; payment-freshness mô phỏng
GET receipt đổi trước tác vụ và kiểm không POST, kèm nhánh receipt còn hợp lệ.
Các ca tiền/kho/intake→apply/recovery còn lại dùng API local thật như mô tả trên.

Log/report/manifest ở thư mục artifact ngoài repo `wp06-audit-fixes` cùng kho local
ngày17/11; `verification-summary.json` lưu build ID và SHA256 sáu file code/test.
Chi tiết lệnh/kết quả và trạng thái task17 ở execution §7. Không đổi dependency,
token/CSS/asset, API/schema/BE hoặc storefront. Chưa push/CI/demo/nghiệm thu MS-06.

## Rà token và giao diện admin — 17/11/2026

Theo yêu cầu rà UI trước PR/CI/demo, theme admin được tách thành
`src/styles/admin/theme.css`; `globals.css` giữ layout, component và responsive.
19 token semantic đều có sử dụng: nền thực tế, surface/hover/field, ink, border,
trạng thái, focus, shadow và pill. Hợp nhất các màu gần nhau cùng vai trò; giữ
khác biệt có mục đích của backdrop, column, avatar và shadow từng lớp. Không
token hóa mọi khoảng cách hoặc đổi hierarchy chỉ để tất cả trông giống nhau.

Board desktop gom công cụ cùng hàng ở màn rộng; hai cột tại ≤1200px, một cột
chọn tiến độ tại ≤600px. Điều chỉnh chiều cao vùng card và cỡ chữ mã/thời gian.
Bảng có region tên rõ/tab stop để cuộn bằng bàn phím; ID có chiều rộng tối thiểu
để tránh hàng ledger quá cao. Dock mobile co theo bề rộng, input mobile 16px,
focus có khoảng cuộn tránh dock/footer và modal chặn scroll chaining.

**Đính chính:** khoảng cuộn của lượt đầu chưa ngăn dock/footer che nội dung.
Phần sửa bố cục và bằng chứng mới ở mục tiếp theo thay kết luận UI đã đủ của
lượt này; kết quả14E2E/12unit bên dưới là lịch sử, không phải kiểm toàn bộ UI.

Login báo busy, khóa nút hiện mật khẩu trong request, liên kết lỗi401 với ô
nhập và trả focus về mật khẩu đã xóa. Label mật khẩu tách khỏi nút hiện/ẩn.
Dialog nhận returnFocusRef tùy chọn, chỉ đọc ref trong effect; CatalogScreen
giữ nút mở trước khi bị disabled để tải dữ liệu. Chuyển giá→kho giữ trigger ban
đầu. Không đổi snapshot kho, immutable intent, unknown/conflict hoặc quyền BE.

Regression lâu dài ở `tests/e2e/admin/ui-accessibility.spec.ts`. Bộ kiểm bị tác
động đạt14/14 desktop/mobile; 12unit admin, lint/typecheck/build/format đạt.
Ảnh, 14 kiểm tương tác, geometry và manifest source ở artifact ngoài repo
`wp06-admin-ui-review`, thư mục bản cuối `verified`/`e2e-final`. Chi tiết và
giới hạn tại [audit UI](../../cane-mvp/evidence/wp06/wp06-admin-ui-audit.md).

Figma live không truy cập được qua Browser Use; chủ dự án cho bỏ thao tác live.
Đối chiếu bản xuất có provenance ngày28/10 trong cane-mvp, không tuyên bố đã
đọc Figma hiện hành. Chỉ code/test admin thay đổi, không đổi storefront hoặc
dependency/config dùng chung. Có kiểm diff và kiểm runtime token admin không
áp vào storefront. MS-06/demo/chấp nhận và PR/CI/merge vẫn là các bước tiếp theo.

## Sửa bố cục sau phản hồi audit — 17/11/2026

Đã tái hiện lỗi thật bằng ảnh viewport: dock fixed che nội dung/phân trang,
footer sticky đè trường nhập ở dialog thấp, tab mobile bị cắt, grid nhóm Giao
hàng kéo main tràn354px tại320px. Ngoài ra có số tiền dòng món bị ngắt và UUID
khoản thu ở tablet bị ép quá hẹp. Audit trước chưa xem đủ ảnh, kết luận hoàn
tất đã được đính chính tại [hồ sơ §6](../../cane-mvp/evidence/wp06/wp06-admin-ui-audit.md#wp06-ui-followup).

- Shell dùng grid header/main/navigation: main cuộn, dock có hàng riêng.
- Dialog có body cuộn, footer trong flow riêng. Summary khoản thu ở cùng body
  form; không đổi submit/dirty/unknown/eligibility. Các field đều có đường cuộn.
- Mobile wrap tab/lựa chọn tiến độ và thu gọn header. `AdminTableRegion` dùng
  chung cho năm bảng, giữ region/label/tabIndex và gợi ý cuộn ngang màn hẹp.
- Grid ngoài và section trong settings dùng minmax(0,1fr)/min-width0; chỉ bảng
  giao hàng cuộn ngang. Tổng dòng món nowrap; UUID có min-width180 mọi viewport.
- Giữ19 token admin của lượt trước, không thêm UI library/dependency, không
  thay code/CSS/token/font/asset/motion/config storefront hoặc BE.

Regression lâu dài: `tests/e2e/admin/responsive-layout.spec.ts` có ba test chạy
desktop/mobile: dock/main không giao nhau và không tràn ngang; cả năm nhóm
settings tại320/390/768px, cuộn tới nút cuối bảng; dialog720×500 cuộn tới mọi
field/ghi chú mà nút không bị che. Đây là kiểm bố cục/hit target, bổ sung cho
ảnh chụp, không tự chứng minh mọi trạng thái UI đẹp hoặc đủ.

Bộ18 E2E phần ảnh hưởng đạt ở build8dm; sau thêm regression/sửa grid,6 layout
đạt ở build7w8. Build cuối `dsc6zvJpf_uavMVPsQ-6v` thêm CSS UUID, build/lint/
typecheck/format/diff-check và6 layout đạt;14 ảnh khoản thu chụp mới đạt. Không
chạy lại18 ca trên build cuối, không chạy lại unit/BE/full storefront/worker.
Không cộng ca lặp thành tổng WP06. Settings restore đạt, dữ liệu MOCK được giữ.

Artifact ngoài Git `wp06-admin-ui-followup`:372 viewport capture qua145 contact
sheet, gồm278 ảnh đầu,80 ảnh sau sửa grid/số tiền và14 ảnh UUID cuối. Các ảnh
cũ còn lỗi được đánh dấu thay thế trong hồ sơ; `visual-review-complete.json`
và inventory ghi đường ảnh. `verification-summary.json`, `e2e-complete`,
`isolation-complete.json`, logs và cleanup ghi bản cuối. Có reuse storage state
Owner trong file private ngoài Git để tránh login dồn; không đưa cookie/PII/
inputs/ảnh vào commit. Một số trạng thái dùng GET fixture và chặn mutation,
không thay bằng chứng BE/quyền thật. Operator vẫn disabled.

Đã kiểm popup “Xem cửa hàng” và cùng tab không nhận theme/token/shell admin.
Figma live, failure list có hàng, Safari/Firefox/thiết bị thật/IME và staging
chưa kiểm. Chưa push/PR/CI/merge/demo/chấp nhận MS-06 hoặc bắt đầu WP07.
