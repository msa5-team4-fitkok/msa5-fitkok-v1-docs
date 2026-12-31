# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

이 파일의 원본은 `msa5-fitkok-v1-docs/CLAUDE.md`이며 여기에서 고치고 커밋한다. 작업 폴더(세 저장소를 함께 둔 상위 폴더)의 `CLAUDE.md`에는 아래 한 줄만 둔다. 상위 폴더는 git 저장소가 아니므로 저장소를 새로 받으면 직접 만든다.

```
@msa5-fitkok-v1-docs/CLAUDE.md
```

이 파일의 경로는 따로 설명이 없으면 상위 작업 폴더를 기준으로 쓴다.

## 프로젝트 개요

핏콕(FitKok): 배달 주문 서비스를 만드는 팀(team4) 프로젝트. 백엔드, 프론트엔드, 설계 문서가 **각각 독립된 git 저장소**이며, 이 루트 폴더 자체는 git 저장소가 아니다. git 명령은 각 하위 폴더에서 실행한다.

| 폴더 | 역할 | 기본 브랜치 |
|---|---|---|
| `msa5-fitkok-v1-api` | Spring Boot 4.2 / Java 21 / MyBatis / MySQL / Spring Security + JWT / MinIO | `master` (원격에 `dev` 있음) |
| `msa5-fitkok-v1-client` | Vue 3 (`<script setup>`) / Vite 8 / Pinia / Vue Router / axios, JavaScript | `main` (원격에 `dev` 있음) |
| `msa5-fitkok-v1-docs` | 설계 문서(HTML)와 이 `CLAUDE.md` | `main` |

## 설계 문서 (`msa5-fitkok-v1-docs`)

| 경로 | 내용 |
|---|---|
| `msa5-fitkok-v1-docs/docs/` | 핏콕 프로젝트 문서. 요구사항 명세서(`02-…`)와 ERD 설계서(`04-database-erd-design.html`)가 있다 |
| `msa5-fitkok-v1-docs/msa-meerkatgram-doc-v1-261210/` | 문서를 만들 때 참조하는 양식. 다른 프로젝트(meerkatgram)의 문서다 |

새 문서는 `docs/`에 만들고, 구성과 형식은 양식 폴더의 `index.html`과 `contents/`(`01-business-policy` ~ `06-screen-design`)를 따른다. 양식의 내용(기능, 규칙, 데이터)은 핏콕의 요구사항이 아니므로 가져오지 않는다. 양식 폴더는 수정하지 않는다.

기능의 기준은 `msa5-fitkok-v1-docs/docs/02-requirements-specification.html`(버전 0.9, 초안)이다. 파일이 크므로 통째로 읽지 말고 기능 ID(`FN-…`, `POL-…`)로 검색해서 해당 부분만 읽는다. 기능을 만들기 전에 해당 카드의 처리 규칙, 예외, 수용 기준을 확인한다.

기능 영역: `AUTH`, `USER`, `MENU`, `CART`, `ORDER`, `SUB`(정기배송), `BRANCH`(직영점), `HQ`, `ADMIN`(직영점 주문·배차), `SUPPLY`(재료 요청), `DLV`, `STOCK`(직영점 품절), `REVIEW`, `CS`(고객센터), `SETTLE`(정산).

여러 기능에 걸리는 핵심 규칙:

- 역할은 사용자, 본사 관리자, 직영점, 배달원이다. 직영점은 대구의 동마다 1곳이고 계정도 1개다.
- 사용자는 위치를 등록하면 반경 3km 안의 직영점을 골라 주문한다. 메뉴와 가격은 본사가 정한다.
- 실시간 주문·배송은 없다. 끼니별 마감은 아침 06:00, 점심 09:00, 저녁 14:00이며, 마감 후에는 주문·변경·취소를 할 수 없다.
- 주문 상태는 주문접수 → 배송완료(취소는 마감 전만)다. 조리·픽업 같은 중간 상태는 없다.
- 수령은 비대면 집 앞 배송만 하며 일회용 보온팩에 포장한다.
- 품절은 본사 품절, 직영점 품절 중 하나라도 해당하면 적용한다.
- 재고는 관리하지 않는다. 재고 차감이나 재고 부족 품절을 만들지 않으며, 직영점은 필요한 재료를 글로 요청만 한다.

문서의 "부록 B. 확인이 필요한 사항"(배달 예정 시각, 질환 항목 목록, 바로 주문 옵션 등)은 확정된 내용이 아니다. DB 구조는 ERD 설계서를 기준으로 하며, ERD의 "9. 확인이 필요한 사항"도 확정되지 않은 내용이다.

## 명령어

백엔드 (`msa5-fitkok-v1-api`에서, PowerShell):

```powershell
.\gradlew.bat bootRun
.\gradlew.bat build
.\gradlew.bat test
.\gradlew.bat test --tests "com.fitkok.v1.Msa5FitkokV1ApiApplicationTests"
```

프론트엔드 (`msa5-fitkok-v1-client`에서):

```powershell
npm install
npm run dev
npm run build
npm run preview
```

프론트엔드에는 테스트와 린터가 설정되어 있지 않다.

## 실행 환경

- 백엔드 설정(`application.yaml`)은 환경 변수를 읽는다: `APP_PORT`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`. 값은 `.env`에 있고 git에서 제외된다.
- Spring Boot가 `.env`를 직접 읽는 설정은 없다. IntelliJ 실행 구성에서 주입하므로, 터미널에서 `bootRun`/`test`를 할 때는 환경 변수를 먼저 설정해야 한다.
- 테스트(`@SpringBootTest`)도 전체 컨텍스트를 띄우므로 같은 환경 변수가 필요하다.
- Vite 개발 서버는 `5173` 고정(`strictPort`)이며 `/api`를 `http://localhost:8080`으로 프록시한다. 따라서 `APP_PORT`는 8080이어야 하고, CORS 허용 Origin도 `5173`이다.
- DB 스크립트는 자동 실행되지 않는다(`sql.init.mode: never`). `src/main/resources/db/schema/261229-create-init.sql`을 실행한 뒤 `db/dummy/dummy_data.sql`을 직접 실행한다. 더미 계정 비밀번호는 `test1234!`.

## 현재 구현 상태

초기 골격 단계다. 백엔드 설명은 `dev` 브랜치 기준이다. `master`에는 `global` 패키지가 없으므로 새 작업 브랜치는 `dev`에서 분기한다.

아래 항목은 **아직 없으므로**, 있다고 가정하지 말 것.

- 백엔드: `global` 공통 패키지만 있다. 도메인 컨트롤러, 서비스, 매퍼, 요청/응답 DTO, 인증 API가 없다.
- 프론트엔드: 화면(`pages/`)이 없고 `router.js`의 라우트 배열이 비어 있다. `useAuthStore.js`의 `requestReissue()` 본문은 주석 처리되어 있다.

## 백엔드 규약

- 패키지 루트는 `com.fitkok.v1`.
- MyBatis XML은 `src/main/resources/mappers/**/*.xml`. `map-underscore-to-camel-case`가 켜져 있다.
- 설정값 클래스는 `@ConfigurationPropertiesScan`으로 등록된다.
- Spring Boot 4 스타터 이름을 쓴다(`spring-boot-starter-webmvc` 등). Boot 3 기준 예제를 그대로 옮기지 말 것.

### 공통 코드 (`com.fitkok.v1.global`)

새 기능은 아래를 재사용한다.

- 응답: 컨트롤러는 `GlobalResponseDTO.success(payload)`를 반환한다. 형태는 `{code, message, payload}`, 성공 코드는 `"00"`.
- 에러: `BusinessException(CustomErrorCode, 로그용 메시지)`를 던진다. `GlobalExceptionHandler`가 응답으로 바꾼다. 원인 예외가 있으면 `cause`를 함께 넘긴다. 에러 코드를 추가하면 프론트의 `errorMessage.js`도 확인한다.
- 접근 제어: `SecurityConfiguration`은 모든 요청을 `permitAll`한다. **로그인이나 권한이 필요한 API는 `@PreAuthorize`를 반드시 붙인다.** 안 붙이면 누구나 호출할 수 있다.
- 인증 정보: `authentication.getName()`이 회원 PK 문자열이고, 권한은 `ROLE_<role>`이다.
- JWT: `JwtProvider`로 발급·검증한다. `JWT_SECRET`은 Base64 문자열이어야 한다. 만료 설정값은 밀리초다.
- 쿠키: `CookieManager`가 리프레시 토큰 쿠키를 다룬다. 쿠키 경로가 `/api/auth/reissue-token`이라 로그아웃 등 다른 경로의 요청에는 쿠키가 실리지 않는다.
- 파일: `MinioManager`의 `validateImage` → `generateObjectKey` → `uploadFile` → `createMinioObjectUri` 순서로 쓴다. 클라이언트가 보낸 이미지 주소는 `validateImageExistsInMinio`로 확인한다. `users.profile`은 `VARCHAR(255)`이고 전체 URI를 저장한다.

### 역할 값 (미해결)

인증·권한 기능을 만들기 전에 팀에서 정해야 한다. 임의로 정하지 말 것.

- 역할은 네 가지인데 `RolePolicy`에는 `NORMAL`, `SUPER`만 있고 더미데이터도 이 두 값만 쓴다. `SUPER`는 본사 관리자다.
- 사용자, 직영점, 배달원은 모두 `NORMAL`이다. 직영점 계정은 `stores.user_id`, 배달원은 `users.store_id`로만 구분된다.
- `provider`는 더미데이터가 모두 `NONE`이며 `ProviderPolicy`(`NONE`, `KAKAO`, `GOOGLE`) 안에서 쓴다.

### DB

DB 스크립트는 `feat/db` 브랜치에서 작업한다. `dev`에 병합되기 전에는 다른 브랜치에 없다. 구조의 기준은 ERD 설계서(0.4, 초안)다.

- 테이블 19개:
  - 회원·직영점: `users`, `stores`
  - 메뉴: `menus`, `disease_tags`, `menu_disease_tags`
  - 품절·재료 요청: `store_menu_soldouts`, `supply_requests`
  - 장바구니·주문·결제: `carts`, `carts_item`, `orders`, `order_item`, `payments`, `payment_item`
  - 정기배송: `subscriptions`, `subscription_schedules`, `subscription_schedule_items`, `subscription_skips`
  - 리뷰·문의: `reviews`, `inquiries`
- 주문 상태, 끼니 등 상태 값은 한글(`주문접수`, `아침`)로 저장하고 있다. ERD에서는 미확정이다.
- 생성 스크립트는 맨 위에서 `DROP TABLE IF EXISTS`로 테이블을 지우고 다시 만들므로, 실행하면 기존 데이터가 모두 삭제된다. 테이블을 추가하면 DROP 문도 추가한다.
- 소프트 삭제를 `deleted_at`으로 한다. `carts`는 `cart_deleted_at`, `orders`는 `order_deleted_at`처럼 접두사가 붙는 테이블이 있다.
- `updated_at` 계열 컬럼에는 `ON UPDATE`가 없으므로 UPDATE 문에서 직접 갱신한다.
- 컬럼명은 `menus.is_sold_out`, `carts_item.cart_detail_id`다. 예전 스크립트의 `is_sild_out`, `cart_dtail_id`는 쓰지 않는다. 그 이름으로 만든 로컬 DB는 생성 스크립트와 더미데이터를 다시 실행한다.
- 금액 컬럼은 모두 `BIGINT`다.
- 장바구니에는 정기배송을 담지 않는다. 결제한 주의 정기배송은 바꾸지 않고, 변경은 아직 결제하지 않은 첫 주부터 적용한다. 일정(`subscription_schedules`)은 다음에 결제할 내용이고, 결제한 회차의 메뉴·단가는 `payment_item`을 따른다.

## 프론트–백엔드 계약

프론트엔드가 이미 아래 형태를 전제하므로 백엔드를 여기에 맞춘다.

- 인증 API: `POST /api/auth/reissue-token`, `/api/auth/logout`. 재발급 응답은 `payload.user`, `payload.accessToken`.
- 액세스 토큰은 메모리(Pinia)에만 두고 `Authorization: Bearer`로 보낸다. 리프레시 토큰은 쿠키이며 한 번만 사용할 수 있다. 만료된 액세스 토큰이 재발급 요청에 실리지 않도록 되어 있다.
- 에러 응답은 최상위 `code` 필드를 가진다. `E02`/`E04`는 axios 인터셉터가 로그아웃 처리하고, 코드별 문구는 `src/utils/errorMessage.js`에만 둔다.
- 화면의 API 오류는 `catch`에서 `useErrorStore().openError(error)`로 넘긴다. 모달은 `App.vue`에 이미 연결되어 있다.
- 이메일·비밀번호·닉네임 정규식(`src/utils/validator/rule/userRule.js`)은 백엔드 DTO의 `@Pattern`과 동일하게 유지한다.
- 업로드 이미지는 jpg/jpeg/png/gif/webp, 10MB 이하. 백엔드 `max-file-size`와 같이 바꾼다.
- 재발급 경로는 `myAxios.js`와 `useAuthStore.js` 양쪽에, `/login` 경로는 `router.js`와 `myAxios.js` 양쪽에 있으므로 함께 바꾼다.

## 작성 스타일

- 주석과 사용자 노출 문구는 한국어로 쓴다.
- 새 라우트는 `createRouteMeta(requiresAuth, isGuestOnly)`로 meta를 만든다.
- 기능별 검증 묶음은 `src/utils/validator/domain/<기능>/`에 둔다.
