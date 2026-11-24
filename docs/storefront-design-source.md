# Nguồn thiết kế và tài nguyên storefront Cane

Canvas được kiểm tra lại ngày **10/10/2026**. Chỉ giữ asset của các layer CANE đang hiển thị; loại lớp ẩn, opacity 0, các mảnh con xuất dư và bản lặp. Hướng dẫn sử dụng: [Storefront foundations](storefront-foundations.md).

## Bản Figma dùng làm nguồn

File do người dùng cung cấp: [Untitled — Cane storefront](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=0-1).

- File key: `qXI0HYHbujoHSgxUrLTLq0`.
- Page: `Page 1`, node `0:1`.
- **Người dùng xác nhận tất cả thiết kế và tài nguyên mang tên CANE trong file này đều đã được duyệt.** Đây là nguồn thiết kế chính thức của storefront Cane, bao gồm các màn hình, component, prototype, intro, ảnh và SVG mang tên CANE.
- Hai frame **Bản chỉnh sửa** dưới đây là mốc triển khai Landing và Products. Trạng thái phê duyệt dựa trên xác nhận trực tiếp của người dùng; không phụ thuộc checkbox `Ready for dev` trong Figma.
- `CRAV — All Screens` (`600:2612`) là bộ tham chiếu. Chỉ dùng các phần được kế thừa vào frame Cane; không lấy màn hình CRAV làm giao diện Cane.

| Mục đích | Frame / component | Node nguồn | Kích thước đã đọc |
| --- | --- | --- | --- |
| Trang chủ `/` | CANE — Landing — Bản chỉnh sửa | [259:5](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=259-5) | 1520.8 × 10093.28 |
| Trang sản phẩm `/products` | CANE-products-Bản chỉnh sửa | [470:874](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=470-874) | 1520.8 × 4851.28 |
| Card sản phẩm | CANE / Product Card | [493:4421](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=493-4421) | 9 sản phẩm, mỗi sản phẩm có Default và Hover |
| Menu, cart, checkout | CANE — Prototype states | [500:3452](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=500-3452) | Có trạng thái mở trên cả Landing và Products |
| Thêm vào giỏ | CANE — Add to cart components | [511:11511](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=511-11511) | Add to cart + Cart feedback |
| Phản hồi thêm vào giỏ | CANE — Add to cart feedback | [511:11575](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=511-11575) | Added to cart / Viewport overlay |

Các trạng thái overlay:

| Trạng thái | Landing | Products |
| --- | --- | --- |
| Menu mở | `500:6065` | `500:3453` |
| Cart mở | `500:6694` | `500:4290` |
| Checkout mở | `500:7412` | `500:5216` |

Landing gồm Hero, Our Classics, Freshly Pressed, Crafted from Cane, Pure Goodness, Take Away, Taste the Goodness và Footer. Có header và floating cart riêng.

## Font sẽ dùng

Thông tin dưới đây đọc từ bảng Typography của các layer cụ thể, không suy đoán từ hình dáng chữ.

| Font | Style / weight | Vai trò đã xác minh | Layer minh chứng |
| --- | --- | --- | --- |
| **Mouse Memoirs** | Regular / 400 | Điều hướng, mô tả Hero, tên sản phẩm | PRODUCTS `259:310`: 20 px / line-height 29.95; mô tả Hero `264:26`: 27.6 / 27.65; Cane Vinegar `493:4347`: 43 / 64.5 |
| **Modak** | Regular / 400 | Logo CANE và chữ trang trí | Logo header `259:306`: 61.4 / 61.44; PURE `304:13`: 43 / 38.7 |
| **Barlow Condensed** | Bold / 700; ExtraBold / 800 | Tên sản phẩm tiếng Việt và ribbon | `330:39`; GOODNESS IN EVERY SIP `259:45`: 32 / 38 |
| **Lilita One** | Regular / 400 | OUR CLASSICS và nhãn NEW | `259:230`: 38 / 48; `330:61` |
| **Chewy** | Regular / 400 | Sticker chữ | `330:75`: 32 / 29.7143 |
| **Caveat Brush** | Regular / 400 | Tiêu đề viết tay | `365:448`: 45 / 48 |

Nhóm tiêu đề Hero `259:9` mang tên `SWEET CANE — Mouse Memoirs / Chữ nhấp nhô`; chữ được tách thành từng layer. Khi triển khai cần giữ bố cục từng chữ và biến đổi của chúng.

Nguồn font chính thức: [Mouse Memoirs trên Google Fonts repository](https://github.com/google/fonts/tree/main/ofl/mousememoirs), [Modak trên Google Fonts repository](https://github.com/google/fonts/tree/main/ofl/modak). Metadata xác nhận cả hai là font Regular 400, giấy phép OFL: [Mouse Memoirs metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/mousememoirs/METADATA.pb), [Modak metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/modak/METADATA.pb).

Bản nhập Figma ban đầu self-host **7 file font, 6 family**, kèm metadata và giấy phép gốc. Chewy dùng Apache 2.0; năm family còn lại dùng OFL. SHA-256 và URL nguồn từng file nằm ở [font-sources.json](design/font-sources.json). Các số đo trên là minh chứng layer, không phải kích thước áp dụng đồng loạt cho mọi breakpoint.

**Điều chỉnh runtime 29/10/2026 theo yêu cầu đối chiếu CRAV:** storefront dùng Mouse Memoirs 400 và Modak 400 theo vai trò; Barlow Condensed 700 dùng cho tên sản phẩm carousel và fallback tiếng Việt. Tên carousel giữ CSS gốc để tránh trộn glyph giữa các font. Lilita One, Chewy, Caveat Brush và Barlow 800 đã bỏ khỏi public/cấu hình. [Bảng đối chiếu từng section và quy tắc hiện tại](storefront-foundations.md#font-và-token) thay thế gán font Figma trong triển khai; bảng nguồn phía trên được giữ làm lịch sử.

Đã kiểm tra cmap của cả 7 font nguồn bằng chuỗi tên sản phẩm tiếng Việt. Hai weight của Barlow Condensed đủ glyph trong mẫu; các font trang trí còn thiếu một số dấu. CSS đặt Barlow Condensed trong chuỗi fallback. Kết quả cụ thể: [font-glyph-coverage.json](design/font-glyph-coverage.json). Khi triển khai text, dùng vai trò runtime ở bảng đối chiếu và kiểm tra các chữ có dấu.

## Ảnh sản phẩm

Nguồn chung: [CANE — Assets sản phẩm, 572:7130](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=572-7130).

**Chọn bộ sản phẩm xóa nền cho card và ảnh chi tiết.** Card Cane Vinegar đang dùng layer `Giấm mía · Cane Vinegar — Xóa nền` (`493:4344`). Bộ có nền được lưu riêng làm tham chiếu. Bộ SVG Light là tài nguyên vector thay thế; chưa xác minh được toàn bộ card đã chuyển sang bộ này.

| Tên file đề xuất | Sản phẩm | Node xóa nền | SVG Light tương ứng |
| --- | --- | --- | --- |
| `cane-juice-bottle` | Nước mía chai | `258:2` | `570:2613` |
| `cane-vinegar` | Giấm mía | `258:3` | `570:2614` |
| `cane-tea` | Trà mía | `258:4` | `570:2615` |
| `cane-candy` | Kẹo mía | `258:5` | `570:2616` |
| `cane-syrup` | Syrup mía | `258:6` | `570:2617` |
| `cane-molasses` | Mật mía | `258:7` | `570:2618` |
| `raw-cane-sugar` | Đường mía thô | `258:8` | `570:2619` |
| `whole-cane-sugar` | Đường mía nguyên chất | `258:9` | `570:2620` |
| `cane-juice-cup` | Nước mía ly | `258:10` | `570:2621` |

- Bộ xóa nền: [257:3](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=257-3).
- Bộ có nền/tham chiếu: [255:2](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=255-2).
- Bộ SVG Light: [570:2612](https://www.figma.com/design/qXI0HYHbujoHSgxUrLTLq0/Untitled?node-id=570-2612), gồm 9 asset có tiền tố 01–09.
- Ảnh cutout đang dùng ở `public/images/products/`, giữ nguyên byte ảnh gốc, alpha và độ phân giải. Chín ảnh có nền chỉ dùng tham chiếu trong Figma đã bỏ khỏi `public` vì không có consumer trong code.
- Cả 9 SVG Light đã được xuất trực tiếp bằng Figma vào `public/svg/products/`, giữ nguyên viewBox và nội dung export.

## Ảnh của các section

Ưu tiên export layer đang đặt trong Landing/Products để giữ đúng crop, mask và compositing. Các nhóm Assets là nguồn đối chiếu, không mặc định thay layer đang dùng bằng mọi biến thể trong nhóm.

| Vùng | Tài nguyên xác định | Node / nhóm nguồn |
| --- | --- | --- |
| Hero | Bộ ba nước mía tươi cao cấp | Layer đang dùng `282:4`; nhóm Hero / Bộ ba `415:1061`, asset `415:459` |
| Our Classics | Generated products 1 và 2 | Nhóm `356:2`; assets `356:3`, `356:14` |
| Freshly Pressed | Mía trái/phải, mascot cập nhật | Nhóm `367:467`; mía trái `366:463`, phải `366:464`, mascot `414:6` |
| Foreground overlay | Mía hai bên đang hiển thị | Nhóm `375:565`; layer trái `367:472`, phải `367:473` |
| Crafted from Cane | Cảnh ép mía | Asset `366:466`; layer trong trang `259:100` — CANE / press |
| Pure Goodness | Mía tím, quất/tắc | Nhóm `389:59`; assets `389:60`, `389:64` |
| Take Away | Sa Pa, Hà Nội, Huế, Đà Nẵng, Nha Trang, TP.HCM, Cần Thơ; cây dừa, cây tán tròn, bát đường | Nhóm `449:108`; các khung `449:110`, `449:113`, `449:116`, `449:119`, `449:122`, `449:125`, `449:128`, `449:131`, `449:134`, `449:137` |
| Taste the Goodness | Người uống nước mía | Nhóm Lifestyle `436:372`; asset `436:280` |
| Taste the Goodness / Footer | Đường viên và lá mía | Asset `436:282` trong nhóm Lifestyle |

Ảnh section đã lưu ở `public/images/storefront/`. Dùng alias trong `src/config/storefront/assets.ts` để lấy đường dẫn và kích thước. Bộ hiện dùng gồm **44 PNG** được tham chiếu trong storefront. Các layer/crop sử dụng ảnh nằm ở [storefront-assets.json](design/storefront-assets.json).

## SVG sẽ dùng

| Mục đích | Nguồn | Cách dùng |
| --- | --- | --- |
| Mắt và lông mày Hero | CANE — Banner — Face SVG `613:5799` | Export riêng 4 bộ phận để giữ khả năng animation |
| Mắt Hero trái / phải | `613:5775`, `613:5777` | Vector shape tương ứng `613:5776`, `613:5778` |
| Lông mày Hero trái / phải | `613:5779`, `613:5781` | Vector shape tương ứng `613:5780`, `613:5782` |
| Tay Freshly Pressed | CANE — Freshly Pressed — Hands SVG `613:5800` | Giữ các phần độc lập phục vụ animation |
| Mắt Freshly Pressed | Hover eyes `626:6088`; bộ Gaze `626:5754` | Có Rest, Center và 8 hướng nhìn; kiểm tra cấu trúc từng variant khi triển khai |
| Sóng chuyển section | Our Classics `334:58`; Taste the Goodness `432:91`; các layer SVG trong section | Export vector từ chính frame Cane |
| Cây dừa | Layer `449:141`; nguồn SVG `479:2` | Trang đang dùng PNG `cane-06-cay-dua`; SVG 17,79 MB không dùng đã bỏ khỏi `public` |
| Décor Take Away | Décor — Mây / Cỏ / Đá — SVG `449:201` | Giữ các phần cần chuyển động tách riêng |
| Máy bay Take Away | Layer đang dùng `453:242`; nguồn `449:192` | Dùng phần đã kế thừa trong Cane |
| Cart, dấu cộng, social icons | Cart SVG `500:3444`; dấu cộng mẫu card `638:283`; Follow us `421:131` | Export icon gốc thay vì lấy icon gần giống từ thư viện khác |

Bộ CRAV Face & Hands (`612:5132`) là nguồn tham chiếu của các phần đã được kế thừa. Đối với Hero và Freshly Pressed, ưu tiên node mang tên CANE trong trang chính.

SVG nằm trong `public/svg/decorations/` và `public/svg/icons/`. Giữ mắt, lông mày, tay và các chữ vector Hero riêng. Runtime mắt dùng sáu path trong `gaze-rest.svg` cùng ma trận ở `src/lib/motion/gaze.ts`; chín SVG hướng nhìn còn lại là đầu vào cần thiết để sinh lại dữ liệu bằng `prepare-gaze.mjs`. Intro vẽ curtain/cover bằng path animation và thanh tiến độ sát hai mép bằng CSS. Màu của ray và phần chạy giữ theo các node Figma `584:3696` và `584:3697`. Shape của nút Shop giữ geometry inline. Logo header vẫn dùng text **Modak**. Máy bay trong Landing dùng IMAGE fill, được lưu dưới dạng ảnh gốc.

## Intro đã được duyệt

**Cả hai nhóm intro đều đã được người dùng duyệt:**

| Nhóm | Node nguồn | Nội dung |
| --- | --- | --- |
| CANE — Intro — Jelly / Center drop | `584:2612` | Loading, Exit và Curtains |
| CANE — Intro 2 | `580:2612` | SWEETENING… và 3 trạng thái màu |

Người dùng đã xác định trigger: Intro 1 cho lần load tài liệu, Intro 2 cho điều hướng giữa hai trang. Ngày 2026-10-13, bản sao `.fig` mới được xuất qua Chrome vì Figma MCP hết quota. Timeline chính thức của Intro 1 dài 4,5 giây; quỹ đạo, góc xoay, contact flex/jelly, caption và progress được đọc từ KEYFRAME_TRACK trong file, không phỏng đoán từ ảnh tĩnh.

## Runtime intro

Intro 1 có chín sản phẩm rơi vào điểm chung, bật/lăn ra hai tầng, 36 trạng thái contact-flex và tám caption. Runtime tái sử dụng chín SVG Light của sản phẩm: một vector cho mỗi instance, không chứa bitmap nhúng. Quỹ đạo, góc xoay, scale, offset và pivot contact giữ nguyên dữ liệu nguồn. HOLD chọn trạng thái tại mốc, không crossfade; renderer bù padding của frame PNG nguồn để vector giữ đúng hộp sản phẩm. Cụm sản phẩm được thu nhỏ 15% theo yêu cầu người dùng, giữ tọa độ/quỹ đạo nguồn và clip frame. Intro 2 dùng Mouse Memoirs `SWEETENING…`, ba màu xanh/gold/light lime và nền cuối `#dee95a`.

**Giới hạn độ khớp jelly:** contact-flex trong Figma dùng IMAGE fill đã uốn cục bộ artwork. Bản SVG giữ squash/stretch và timing của từng contact nhưng chưa tái tạo phần cong nhãn/nắp đã bake vào PNG; không gọi đây là khớp hình dạng 100%. Bản PNG nguyên byte được giữ trong commit `d8a9920` và thư mục artifact của phiên để đối chiếu hoặc rollback. Không trace PNG thành SVG hay thêm filter/path morph đắt tiền chỉ để đổi định dạng.

Browser CRAV và source module `83138` (loader), `82148` (transition), `55334` (readiness), `59598` (reveal) xác minh curtain và gate animation. Leave hoàn tất trước router push; enter chỉ chạy sau commit của pathname. Cane thêm điều kiện đúng main đích, Activity đang hiện và scope đã hydrate; không chấp nhận main của trang cũ khi route mới chưa tồn tại.

| Thao tác | Intro | Animation nội dung |
| --- | --- | --- |
| Mở/reload `/` hoặc `/products` | Intro 1, một lần mỗi document | Đợi intro release |
| Link giữa hai route | Intro 2 cover/reveal | Hydrate sau curtain, entrance sau reveal |
| Back/Forward | Bỏ qua curtain như logic back của CRAV | Effect của route được kích hoạt lại |
| Cùng route/search, anchor, modified click, external/download link | Điều hướng native | Không replay route vì anchor |
| Cuộn tiến/lùi trong một lượt vào trang | Không intro | Entrance một lần; scrub/parallax/journey đảo theo scroll |
| Resize qua breakpoint | Không intro | Bộ nhớ entrance giữ qua lần rebuild |
| Reduced motion/không-JS | Không intro động | Nội dung tĩnh đầy đủ |

`motion/intro` tách presentation, renderer và lifecycle. `lib/motion/intro-keyframes.json` giữ dữ liệu nguồn; sampler thuần giữ easing và keyframe, GSAP chạy một clock chung. `lib/motion/intro-contact.ts` chọn contact và tính inset; `intro-transform.ts` ghép ma trận nguồn, không quản lý DOM. `config/storefront/intro.ts` ánh xạ instance Figma đến SVG có sẵn trong asset manifest. Mỗi SVG nằm trong wrapper HTML riêng để compositor xử lý transform, tránh vẽ lại toàn scene SVG. ResizeObserver cập nhật scale của frame nguồn khi kích thước stage đổi; disconnect sau intro. Renderer cache thuộc tính để tránh ghi lại transform/opacity tĩnh; không re-render React mỗi frame. `scripts/design/import-intro-motion.mjs` tái xuất track từ bản sao Figma (parser openfig-core chạy ngoài bundle); tham số thư mục cuối tùy chọn xuất PNG tham chiếu ra ngoài repo. `route-motion` phối hợp document/route hold với entrance và Lenis; reset transition không được bỏ gate của intro đầu còn chạy. Chỉ khóa `inert` sau marker hydration của nội dung, tránh thay đổi route HTML đang stream.

Prepaint bật gate trước paint và bỏ nó sau 8 giây nếu controller không khởi tạo. Controller giới hạn mỗi batch decode ảnh/font ở 2,5 giây, có fail-open 10 giây nếu readiness đứng. Ảnh hero của page được tìm sau hydration; bỏ qua layout responsive đang ẩn và ảnh dưới viewport. Transition giới hạn chờ ảnh critical ở 1,6 giây sau commit, nhưng luôn đợi main đích và hydration. Router bị kẹt 6,5 giây sẽ được phục hồi bằng document navigation phía sau curtain, tránh mở màn để lộ Home. Tab chuyển background không làm mất curtain đang đợi trang. Hoàn tất/preference change trả scroll/focus; timer, observer, listener, RAF và GSAP context đều có cleanup.

Next Activity có thể giữ DOM route cũ. Readiness phải gồm visible destination và hydration; bộ nhớ reveal thuộc lần activation hiện tại để route quay lại không giữ hidden style hoặc bỏ mất entrance. Artifact QA nằm ngoài repo trong thư mục phiên Codex.

Kiểm chứng nền tảng: lint, production build; unit test kiểm tra keyframe, HOLD, cubic progress, gate và Activity. Browser đối chiếu timeline Figma, load trực tiếp Products, route lặp lại với đủ chín card, Back/Forward, reduced motion và không-JS. Chặn JS chunks xác minh watchdog trả nội dung tĩnh sau khoảng 8 giây. Artifact QA nằm ngoài repo trong thư mục phiên Codex.

Chrome QA ngày 2026-10-13: bản nền PNG đã được kiểm tra cả hai chiều với mạng trễ 2,2 giây, không có frame revealing chứa main của trang cũ. Bản SVG kiểm tra lại load trực tiếp Home/Products ở 390, 768, 1024 và 1536 px, cả hai chiều, Back/Forward và lượt quay lại Products: đủ chín card hiện sau cuộn. Reduced motion không yêu cầu chín SVG intro; đổi preference sau đó không replay hoặc khóa nội dung. Không-JS giữ nội dung tĩnh. Sau intro các img sản phẩm bỏ src và observer resize disconnect. 37 unit test và validator hash đều đạt; đối chiếu dữ liệu sinh lại với commit nền cho thấy toàn bộ timing, track, easing và matrix không đổi.

Lượt đo production không chụp screenshot/đọc layout trong lúc chạy, viewport 1536 × 674: bản SVG wrapper HTML có p95 **18,5 ms/frame**, max **125,9 ms** (248 frame, nhịp khựng ở khởi tạo); bản PNG nền có p95 18,4 ms, max 198,3 ms. Không coi khác biệt max của hai lượt là bằng chứng causal. Chín vector tải khoảng **244 KB sau gzip**, thay cho 36 PNG nguồn khoảng 598 KB; source SVG chưa nén lớn hơn (726 KB). Bản thử đặt sản phẩm trong một SVG lớn bị chậm hơn khi đo và đã được thay bằng wrapper HTML. Đây là số đo của máy local, chưa phải cam kết 60 fps trên mọi thiết bị; chuyển sang SVG không tự giải quyết mọi nhịp khựng của entrance. Chrome connector không hỗ trợ CPU Profiler nên chưa xác định chính xác call stack của các nhịp này.

## Token và số đo gốc

Bản .fig mới xuất trực tiếp bằng Figma lúc **2026-10-10 02:26:00.971 UTC** có 6.446 node trong 10 root CANE; 4.728 node vượt qua kiểm tra visibility/opacity của toàn bộ tổ tiên. Phạm vi xuất asset chỉ lấy các node này và IMAGE paint đang bật.

Đã bỏ inventory và snapshot cache đầy đủ. [storefront-figma-nodes.json](design/storefront-figma-nodes.json) chỉ giữ **729 node** làm nguồn số đo token hoặc placement: kích thước, transform, auto-layout, khoảng cách, bo góc, viền và typography. Token semantic đã nhập vẫn ở src/config/storefront/design-tokens.json; CSS sinh ở src/styles/storefront/tokens.css.

Không ép các giá trị lẻ về thang spacing 4/8. Radius sentinel 26843500 của Figma được ánh xạ thành pill 9999px trong CSS. Viền chữ trang trí và border UI được ghi riêng trong token.

## Phương pháp nhập và kiểm tra

Figma MCP đã hết lượt gói Starter. Đã dùng giao diện Figma để xuất .fig mới và giải mã bằng openfig-core@0.4.1 ở công cụ tạm ngoài repo. **44 PNG** đang dùng giữ nguyên byte gốc. 9 SVG Light dùng export trực tiếp của Figma; các vector khác dùng geometry của chính .fig, giữ tọa độ float32, transform, fill, stroke geometry và opacity. Manifest ghi method từng SVG.

Bộ sau kiểm kê ngày 2026-10-14 có **68 SVG**, **240 placement** trong manifest cùng chín instance intro, **44 PNG và 7 file font**. Trong số SVG có chín bản Gaze phục vụ script sinh dữ liệu. Mỗi placement giữ kích thước và viewBox nguồn. Những bitmap tham chiếu nằm trong cấu trúc SVG sản phẩm không xuất thêm thành PNG rời; riêng chín SVG Light của intro không có IMAGE/bitmap nhúng, được validator kiểm tra. Font được so sánh SHA-256: cả 7 file đều khác nhau và đang được dùng, gồm hai weight 700/800 của Barlow Condensed.

Kiểm kê trước khi dọn: 165 file, **111.099.568 byte**. Không có nhóm trùng SHA-256; cả 53 PNG không có bản trùng pixel RGBA, 93 SVG (gồm năm icon mẫu Next.js) không có bản render trùng ở kích thước chuẩn hóa 512 × 512. Đây là kiểm tra bản sao, không dùng độ giống hình ảnh để tự gộp các crop hoặc pose khác nhau. Đã bỏ **34 file, 33.994.083 byte**: chín PNG có nền, SVG cây dừa không dùng, chín sticker prototype, sáu curtain/cover tĩnh, bốn SVG/icon không dùng và năm icon mẫu Next.js. Alias, manifest và alias dư `plusHover`/Gaze đã dọn đồng bộ. `public` còn **131 file, 77.105.485 byte**; giấy phép/metadata font và đầu vào script Gaze vẫn được giữ. Báo cáo và bản lưu phục hồi nằm ngoài codebase, trong thư mục artifact phiên Codex.

Các bản có nền/xóa nền và SVG minh họa/PNG chụp sản phẩm có hình khác nhau nên giữ riêng. Đã bỏ ảnh montage kiểm tra cũ khỏi repo để tránh thêm bản ảnh lặp.

Đây là snapshot tại thời điểm trên, không tự đồng bộ Figma. Hai route `/` và `/products` đã triển khai; font/CSS gắn vào root layout storefront. Menu, cart, hover card và checkout concept đã đối chiếu các variant của `500:3452`. Cart dùng Zustand và persist theo provider; mắt hero chớp lặp mỗi 3 giây theo yêu cầu người dùng. Chưa có frame mobile chính thức được xác minh; responsive là adaptation. Kết quả và giới hạn nằm trong [QA](design/storefront-qa.md).
