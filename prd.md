# Site Directory — PRD

## 1. 프로젝트 개요

| 항목 | 내용 |
|---|---|
| 프로젝트명 | Site Directory |
| 도메인 | `sites.hhajae.com` |
| 서비스 유형 | 개인 웹사이트 디렉터리 |
| 접근 권한 | 누구나 접근 가능 |
| 콘텐츠 관리 | Git 저장소 내 단일 JSON 파일 수정 |
| 아키텍처 | 정적 웹사이트 (SSG) |
| 기본 UI 언어 | 영어 (`lang="en"`) |

### 1.1 목적

`hhajae.com` 및 그 하위 도메인에서 운영하는 웹사이트, 서비스, 프로젝트(필요 시 외부 도메인 프로젝트 포함)를 하나의 페이지에서 확인하고 접근할 수 있도록 한다.

### 1.2 핵심 원칙

- 웹사이트의 수가 증가하더라도 구조적인 변경 없이 확장할 수 있어야 한다.
- 콘텐츠와 UI를 분리한다.
- 모든 웹사이트 정보와 트리 계층은 단일 데이터 파일(`sites.json`)에서 관리한다.
- 동일한 정보를 여러 곳에서 중복 관리하지 않는다.
- 불필요한 백엔드 및 외부 서비스 의존성을 최소화한다.
- 직관적인 탐색과 깔끔한 디자인을 우선한다.

## 2. 도메인 구조

다음은 향후 확장을 고려한 도메인 구조 예시이다.

```text
hhajae.com
├── sites.hhajae.com
├── services.hhajae.com
│   ├── mdlogger.services.hhajae.com
│   └── ...
├── labs.hhajae.com
│   └── ...
├── docs.hhajae.com
├── blog.hhajae.com
└── status.hhajae.com
```

| 도메인 | 역할 |
|---|---|
| `hhajae.com` | 개인 홈페이지 및 포트폴리오 |
| `sites.hhajae.com` | 전체 웹사이트 디렉터리 |
| `services.hhajae.com` | 실사용 웹 서비스 |
| `labs.hhajae.com` | 실험적 프로젝트 및 프로토타입 |
| `docs.hhajae.com` | 프로젝트 및 기술 문서 |
| `blog.hhajae.com` | 개인 및 기술 블로그 |
| `status.hhajae.com` | 서비스 운영 상태 페이지 |

위 구조는 권장 사항이며, 모든 도메인에 실제 웹사이트가 존재할 필요는 없다. 새로운 서브도메인, 카테고리, 그리고 `hhajae.com` 외부 도메인의 등록 및 그룹화에도 제한을 두지 않는다.

## 3. 페이지 구성

단일 페이지로 구성하며, 별도의 상세 페이지는 제공하지 않는다.

### 3.1 Header

- 서비스 로고 또는 워드마크
- 메인 홈페이지 링크 (`hhajae.com`, 새 탭)
- GitHub 프로필 링크 (새 탭)
- 테마 변경 버튼

### 3.2 Introduction

- 제목: Site Directory
- 설명: A directory of my websites, services, and experiments.

과도한 크기의 Hero 영역이나 장식적 요소는 사용하지 않는다.

### 3.3 Toolbar

- 검색창
- 카테고리 필터 (단일 선택)
- 운영 상태 필터 (단일 선택)
- Grid / Tree 보기 전환 버튼
- 필터 초기화 버튼 (검색어 또는 필터 적용 시 노출)
- 결과 개수 표시 (예: `Showing 3 of 12 sites`)

### 3.4 Directory

선택한 보기 방식에 따라 웹사이트 목록을 카드 그리드 또는 트리 형태로 표시한다. 표시할 항목이 없을 경우 상황에 맞는 빈 상태 안내를 표시한다.

### 3.5 Footer

- 저작권 정보
- 메인 홈페이지 링크 (새 탭)
- 디렉터리 소스코드 링크 (공개 저장소인 경우, 새 탭)

## 4. 기능 요구사항

### FR-01. 웹사이트 카드

각 웹사이트를 독립적인 카드 형태로 표시한다.

카드에는 다음 정보를 포함한다.

- 사이트 아이콘
- 사이트 이름
- 한 줄 설명 (일관된 카드 높이를 위해 최대 2줄 말줄임 처리)
- 도메인 주소 (표시 시 프로토콜 스킴 생략 가능, 예: `mdlogger.services.hhajae.com`)
- 카테고리
- 운영 상태
- 웹사이트 이동 링크
- GitHub 저장소 링크 (있는 경우)

**동작 및 규칙:**
- 카드의 기본 동작은 해당 웹사이트로 이동하는 것이며, GitHub 링크는 별도로 접근할 수 있어야 한다.
- HTML 표준 및 접근성을 위해 `<a>` 태그 중첩을 금지하며, Stretched Link 패턴 등을 사용해 카드 영역 클릭과 GitHub 링크의 독립적인 클릭·키보드 포커스를 모두 지원한다.
- 모든 웹사이트, GitHub, Header/Footer 외부 이동 링크는 새 탭(`target="_blank" rel="noopener noreferrer"`)에서 열린다.
- 디렉터리 자기 자신(`sites.hhajae.com`)이 등록된 경우에도 별도 예외 처리 없이 일반 사이트와 동일하게 표시하고 새 탭으로 이동한다.

### FR-02. 카테고리 분류

웹사이트를 목적에 따라 분류한다.

초기 권장 카테고리는 다음과 같다.

| 카테고리 | 설명 |
|---|---|
| Personal | 개인 홈페이지 및 포트폴리오 |
| Services | 실제 사용을 목적으로 하는 서비스 |
| Labs | 실험적 프로젝트 및 프로토타입 |
| Documentation | 기술 문서 및 프로젝트 문서 |
| Blog | 블로그 및 게시물 |
| Infrastructure | 인프라 및 운영 관련 사이트 |
| Other | 기타 웹사이트 |

- 카테고리는 하드코딩하지 않는다. 데이터 파일에 새로운 카테고리를 추가하면 UI에도 자동으로 반영되어야 한다.
- 카테고리 섹션과 카테고리 필터 버튼의 노출 순서는 `sites.json` 내 **최초 등장 순**(트리 깊이 우선 전위 순회 기준)을 따른다.
- 카테고리와 Tree View 계층은 독립적으로 관리한다.

### FR-03. 검색

사용자가 입력한 검색어에 따라 웹사이트 목록을 실시간으로 필터링한다.

- **검색 대상:** 사이트 이름, 사이트 설명, URL(도메인 주소), 카테고리, 자신의 트리 노드 라벨 및 자신이 속한 모든 상위 트리 노드의 라벨
- 각 웹사이트의 상위 트리 노드 라벨을 포함한 검색 규칙은 Grid View와 Tree View에 동일하게 적용한다.
- 대소문자를 구분하지 않으며 부분 일치를 지원한다.
- 검색을 위해 별도의 서버 요청을 발생시키지 않는다.
- 현재 표시 중인 사이트 개수와 전체 사이트 개수를 실시간으로 갱신한다. (예: `Showing 3 of 12 sites`) 검색 및 필터 결과 개수는 조건에 직접 일치하는 사이트만 집계하며, 계층 유지를 위해 표시되는 상위 노드는 포함하지 않는다.
- **빈 상태(Empty State) 구분:**
  - 등록된 사이트는 있으나 검색·필터 결과가 0건인 경우: 안내 문구(예: `No matching sites found.`)와 필터 초기화 버튼을 함께 표시한다.
  - 등록된 사이트 자체가 0건인 경우: 초기화 버튼 없이 안내 문구(예: `No sites listed yet.`)만 표시한다.

### FR-04. 필터 및 URL 상태 동기화

카테고리 및 운영 상태를 기준으로 웹사이트 목록을 필터링할 수 있도록 한다.

- 카테고리 필터와 운영 상태 필터는 각각 **단일 선택**으로 동작하며, 전체 항목을 표시하는 `All` 옵션을 제공한다.
- 검색어, 카테고리 필터, 운영 상태 필터의 동시 적용을 지원한다.
- 필터 초기화(검색어 및 모든 필터를 기본값으로 복원)를 지원한다.
- Grid 및 Tree 보기 간 전환 시 검색어와 필터 상태를 유지한다.
- **URL 쿼리 파라미터 동기화:** 현재 보기 방식, 검색어, 카테고리, 운영 상태(예: `?view=tree&category=Services&status=active&q=md`)를 URL 쿼리 파라미터와 동기화하여 링크 공유 및 새로고침 시 상태를 유지한다. 기본값(`view=grid`, `All`, 빈 검색어)은 쿼리에서 생략하며, 유효하지 않은 쿼리 값은 기본값으로 폴백한다. 검색어 입력 및 필터·보기 변경 시 브라우저 방문 기록이 누적되지 않도록 `replaceState` 방식으로 URL을 갱신한다.

### FR-05. 운영 상태

각 웹사이트의 운영 상태를 표시한다.

| 상태 | 데이터 값 | 의미 |
|---|---|---|
| Active | `active` | 운영 중 |
| In Development | `development` | 개발 중 |
| Archived | `archived` | 운영 또는 개발 종료 |

- 운영 상태는 데이터 파일에서 수동으로 관리한다.
- `archived` 항목은 접근성 대비 기준을 유지하는 선에서 시각적 비중을 살짝 낮춰(muted) `active` 서비스와 자연스럽게 구분되도록 한다.
- 실시간 서버 응답 여부, 가동률, 장애 발생 여부 등은 확인하지 않는다. 운영 상태는 서비스의 생명주기를 의미하며 실시간 접속 가능 여부를 보장하지 않는다.

### FR-06. GitHub 연동

- 공개 GitHub 저장소가 존재하는 웹사이트의 경우 저장소 이동 링크를 제공한다.
- GitHub API는 사용하지 않는다.
- 저장소 주소가 등록되지 않은 경우 관련 버튼이나 아이콘을 표시하지 않는다.

### FR-07. Grid View

기본 보기 방식이다.

- `sites.json`의 중첩 트리에서 실제 웹사이트(`site`) 정보를 가진 항목만 깊이 우선 전위 순회(문서 등장 순)로 추출해 카드 형태로 배치한다.
- 화면 크기에 따라 열 개수를 자동 조절하며, 카테고리가 다르더라도 단일 반응형 그리드 안에서 카드를 옆으로 연속 배치한다.
- 카테고리는 각 카드 내 카테고리 배지와 상단 카테고리 필터를 통해 구분한다.
- 카드 순서는 `sites.json` 등장 순서(깊이 우선 전위 순회)를 따른다.
- 카드 간 정보 배치와 시각적 높이를 가능한 한 일관되게 유지한다.

### FR-08. Tree View

`sites.json`에 개발자가 직접 정의한 계층 구조에 따라 웹사이트를 트리 형태로 표시한다.

```text
hhajae.com
├── sites.hhajae.com
├── services.hhajae.com
│   ├── mdlogger.services.hhajae.com
│   └── example.services.hhajae.com
└── labs.hhajae.com
    └── example.labs.hhajae.com

External
└── example.dev
```

- URL 파싱으로 트리를 자동 추론하지 않으며, `sites.json`에 명시된 중첩 구조와 순서를 그대로 렌더링한다.
- 임의의 깊이를 가진 계층, 실제 웹사이트가 없는 중간/분류 그룹 노드, 그리고 `hhajae.com` 외부 도메인을 모두 지원한다.
- **노드 표시 형식 (표준형):**
  - **사이트 노드 (`site` 존재):** 아이콘 + 노드 라벨(도메인 등) + 사이트 이름 + 운영 상태 배지 + GitHub 링크(있는 경우). 클릭 시 해당 웹사이트로 이동하며, GitHub 링크는 별도로 접근 가능하다.
  - **그룹 전용 노드 (`site` 없음):** 노드 라벨과 접기/펼치기 컨트롤만 표시하며, 웹사이트 이동 링크는 제공하지 않는다.
- **접기/펼치기 및 필터 연동:**
  - 초기 로드 시 모든 노드는 펼쳐진 상태를 기본으로 하며, 하위 노드가 있는 노드는 개별 접기/펼치기를 지원한다.
  - 검색 및 필터 적용 시 조건에 직접 일치하는 사이트 노드와 그 상위 경로 노드만 유지하며, **접혀 있던 상위 경로는 자동으로 펼쳐** 결과가 즉시 보이도록 한다.
  - 계층 유지를 위해 표시되지만 검색·필터 조건에 직접 일치하지 않는 상위 사이트 노드는 검색 결과에 포함하지 않으며, 그룹 전용 노드와 동일하게 표시한다.
  - 검색어와 필터를 모두 해제하면 검색 전 사용자가 설정해 둔 트리 접기/펼치기 상태를 복원한다.
- **모바일 대응:** 깊은 들여쓰기나 긴 도메인 주소에서도 가로 스크롤이 발생하지 않도록 모바일 환경에서는 컴팩트한 들여쓰기와 줄바꿈/말줄임을 적용한다.

### FR-09. 테마

다음 세 가지 테마 설정을 지원한다.

- Light
- Dark
- System

- 최초 접속 시 시스템 설정을 따른다.
- 사용자가 직접 변경한 설정은 브라우저(`localStorage`)에 저장하여 이후 방문 시에도 유지한다.
- **깜빡임(FOUC) 방지:** 정적 페이지 초기 로드 시 HTML 렌더링 전에 저장된 테마 또는 시스템 테마를 동기적으로 적용하여, 다크모드 진입 시 흰 화면이 깜빡이지 않도록 한다.

## 5. 데이터 구조

### 5.1 Single Source of Truth

모든 공개 웹사이트 정보와 트리 구조는 `sites.json` 파일 하나에서 관리한다.

다음 요소는 해당 파일로부터 자동 파생한다.

- Grid View 카드 목록 (트리 평탄화)
- Tree View 계층 구조
- 카테고리 목록 및 노출 순서
- 검색 대상 및 필터 항목
- 운영 상태 및 아이콘 표시

웹사이트 추가, 수정, 삭제 및 트리 재배치를 위해 UI 코드를 변경할 필요가 없어야 한다. 비공개 웹사이트는 `sites.json`에 등록하지 않는다.

### 5.2 데이터 스키마

최상위 구조는 `TreeNode` 객체의 배열이다.

#### `TreeNode`

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `label` | string | O | 트리 노드에 표시할 라벨 (도메인 주소 또는 그룹명) |
| `site` | `Site` | X | 실제 등록된 웹사이트 정보 (그룹 전용 노드인 경우 생략) |
| `children` | `TreeNode[]` | X | 하위 노드 목록 |

#### `Site`

| 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `name` | string | O | 사이트 이름 |
| `url` | string | O | 웹사이트 URL (`https://`) |
| `description` | string | O | 사이트 설명 (권장 1~2줄 내외) |
| `icon` | string | X | Lucide 아이콘 식별자 또는 `/`로 시작하는 로컬 커스텀 SVG/이미지 경로 |
| `category` | string | O | 카테고리명 |
| `status` | enum | O | 운영 상태 (`active` \| `development` \| `archived`) |
| `githubUrl` | string | X | 공개 GitHub 저장소 URL (`https://github.com/...`) |

#### `icon` 필드 해석 규칙

| 입력 형태 | 예시 | 처리 방식 |
|---|---|---|
| `/`로 시작하는 경로 | `"/icons/mdlogger.svg"`, `"/icons/blog.png"` | 프로젝트 내 로컬 커스텀 이미지/SVG 에셋 사용 |
| 일반 문자열 | `"gamepad-2"`, `"user"` | **Lucide Icons** 식별자로 해석 |
| 생략 또는 빈 문자열 | *(미지정, 공백만 있는 경우 포함)* | 기본 아이콘(`"globe"`) 사용 |

### 5.3 데이터 예시

```json
[
  {
    "label": "hhajae.com",
    "site": {
      "name": "Portfolio",
      "url": "https://hhajae.com",
      "description": "Personal portfolio and projects.",
      "icon": "user",
      "category": "Personal",
      "status": "development"
    },
    "children": [
      {
        "label": "sites.hhajae.com",
        "site": {
          "name": "Site Directory",
          "url": "https://sites.hhajae.com",
          "description": "A directory of my websites, services, and experiments.",
          "icon": "compass",
          "category": "Infrastructure",
          "status": "development",
          "githubUrl": "https://github.com/hhajae/site-directory"
        }
      },
      {
        "label": "services.hhajae.com",
        "children": [
          {
            "label": "mdlogger.services.hhajae.com",
            "site": {
              "name": "MD Logger",
              "url": "https://mdlogger.services.hhajae.com",
              "description": "A logging service for Yu-Gi-Oh! Master Duel.",
              "icon": "/icons/mdlogger.svg",
              "category": "Services",
              "status": "development",
              "githubUrl": "https://github.com/hhajae/mdlogger"
            }
          }
        ]
      }
    ]
  },
  {
    "label": "External",
    "children": [
      {
        "label": "example.dev",
        "site": {
          "name": "Example Project",
          "url": "https://example.dev",
          "description": "An independent web project hosted on an external domain.",
          "icon": "globe",
          "category": "Labs",
          "status": "active"
        }
      }
    ]
  }
]
```

위 데이터는 스키마 설명을 위한 예시이며, 실제 사이트 정보 및 계층 구조에 맞게 수정한다.

### 5.4 데이터 처리 및 빌드 검증 규칙

빌드 과정에서 아래 규칙을 검증하며, 위반 시 빌드를 실패 처리한다.

- **필수 필드 및 타입:** 스키마에 정의된 필수 필드 누락, 잘못된 `status` 값, 빈 문자열(`label`, `name`, `description`, `category`)을 허용하지 않는다.
- **노드 유효성:** `site`가 없는 그룹 전용 노드는 최소 1개 이상의 하위 노드(`children`)를 가져야 한다. (의미 없는 빈 그룹 노드 방지)
- **URL 검증 및 중복 방지:**
  - `url`은 유효한 `https://` 주소여야 한다.
  - 호스트명 대소문자 및 루트 경로의 끝 슬래시(`/`)에 한해 정규화한 기준으로 중복 URL을 허용하지 않는다. (예: `https://hhajae.com`, `https://hhajae.com/`, `https://HHAJAE.com`은 동일 URL로 간주하며, `https://hhajae.com/app`과 `https://hhajae.com/app/`은 서로 다른 URL로 간주한다.)
  - `githubUrl`이 지정된 경우 유효한 `https://github.com/...` 주소여야 한다.
- **카테고리 검증 및 오타 방지:**
  - 카테고리 문자열 앞뒤에 공백이 포함된 경우 빌드를 실패 처리한다.
  - 전체 선택 필터 옵션과 충돌하는 예약어 `"All"`(대소문자 무관)은 카테고리명으로 허용하지 않으며, 사용 시 빌드를 실패 처리한다.
  - 대소문자만 다른 중복 카테고리(예: `"Services"`와 `"services"`)가 발견되면 빌드를 실패 처리한다.
- **아이콘 검증:**
  - `icon`이 생략되거나 빈 문자열(공백만 있는 경우 포함)인 경우 기본 아이콘(`"globe"`)을 사용한다. 그 외 유효하지 않은 아이콘 식별자 및 존재하지 않는 로컬 파일 경로는 빌드 실패 처리한다.
  - `/`로 시작하는 커스텀 경로는 빌드 시 해당 로컬 파일이 실제로 존재하는지 검증한다.
  - Lucide 아이콘 식별자는 실제 존재하는 아이콘명인지 검증한다.
  - 외부 `http://` 또는 `https://` 이미지 URL은 허용하지 않는다.
- **정렬 순서:**
  - Tree View는 `sites.json`에 작성된 순서를 그대로 사용한다.
  - Grid View 카드 및 카테고리 목록은 `sites.json` 깊이 우선 전위 순회 기준의 최초 등장 순서를 사용한다.
- **공개 데이터 원칙:** 진짜 비공개 웹사이트는 `sites.json`에 등록하지 않는다.

## 6. UI/UX 디자인

### 6.1 디자인 방향

Minimal, Clean, Developer-oriented.

개인 포트폴리오와 시각적 정체성을 공유하되, 정보 탐색을 우선하는 독립적인 인터페이스를 구성한다.

### 6.2 시각적 원칙

- 절제된 색상 사용
- 일관된 타이포그래피
- 충분한 여백
- 얇은 테두리와 단순한 카드 디자인
- 일관된 아이콘 크기 및 스타일 (Lucide 기본 아이콘과 커스텀 SVG/이미지 간 시각적 균형 유지)
- 도메인 주소에 Monospace 폰트 사용
- 과도한 그림자, 그라데이션 및 애니메이션 지양
- 운영 상태 구분을 위한 제한적인 강조색 사용 및 `archived` 항목의 절제된 톤 다운
- 카드 설명은 최대 2줄 말줄임으로 카드 높이 일관성 유지

### 6.3 레이아웃

| 환경 | 기본 카드 배치 |
|---|---|
| Desktop | 3열 |
| Tablet | 2열 |
| Mobile | 1열 |

- 열 개수는 화면 크기와 콘텐츠 폭에 맞춰 유연하게 조정한다.
- 모바일 환경에서는 Toolbar 컨트롤과 깊은 Tree View 항목이 좁은 화면 폭에서도 자연스럽게 배치되도록 반응형 레이아웃을 적용한다.

### 6.4 접근성

- 키보드를 통한 전체 탐색 지원 (카드 링크, GitHub 링크, 필터, 트리 노드 접기/펼치기 포함)
- 카드 내 중첩 `<a>` 태그 금지 (Stretched Link 등 표준 접근성 패턴 사용)
- 명확한 포커스 표시
- 충분한 텍스트 대비 (`archived` 톤 다운 스타일 포함)
- 아이콘 버튼 및 트리 토글 버튼에 접근 가능한 이름(`aria-label`, `aria-expanded` 등) 제공
- 상태 정보를 색상만으로 구분하지 않음 (텍스트 배지 병행)
- 긴 도메인 주소 및 깊은 트리 중첩으로 인한 가로 스크롤 방지

## 7. 기술 및 아키텍처

### 7.1 기본 구조

```text
sites.json + local icons
        │
        ▼
Build-Time Validation & Icon Resolution
        │
        ▼
Static Site Bundle
  ├── Grid View (Flattened)
  ├── Tree View (Explicit Hierarchy)
  ├── Client Search & Filters
  └── URL Query & Theme Sync
```

정적 빌드 과정에서 데이터 스키마 검증, 커스텀 아이콘 파일 확인 및 사용된 Lucide 아이콘 정적 해석을 수행한다.

검색, 필터, 보기 전환, URL 쿼리 동기화 및 테마 설정은 클라이언트에서 처리한다.

### 7.2 기술 선정 원칙

- 정적 배포 지원
- 최소한의 외부 의존성
- 유지보수가 쉬운 컴포넌트 구조
- TypeScript 기반의 스키마 및 데이터 타입 검증 권장
- **아이콘 번들 최적화:** `sites.json`에서 실제 사용된 Lucide 아이콘만 빌드 타임에 정적으로 포함하며, 아이콘 라이브러리 전체가 클라이언트 번들에 포함되지 않도록 구성한다.
- 포트폴리오와 기술 스택 및 디자인 시스템 공유 권장

구체적인 프레임워크는 본 PRD에서 강제하지 않는다.

### 7.3 배포

- Git 저장소 기반 소스코드 관리
- 기본 브랜치 변경 시 자동 빌드 및 배포
- `sites.hhajae.com` 커스텀 도메인 연결
- HTTPS 적용

## 8. 보안 및 개인정보 보호

- 로그인 및 사용자 계정 기능을 제공하지 않는다.
- 사용자 개인정보를 수집하지 않는다.
- `sites.json`에는 공개 가능한 웹사이트 정보만 작성하며, 비공개 웹사이트 정보는 저장소 및 배포 산출물에 포함하지 않는다.
- 모든 외부 링크는 안전한 방식(`target="_blank" rel="noopener noreferrer"`)으로 처리한다.
- 아이콘은 번들된 Lucide 아이콘 또는 로컬 에셋만 허용하며 외부 이미지 URL을 로드하지 않는다.
- 테마 설정 등 비민감성 UI 설정만 브라우저(`localStorage`)에 저장할 수 있다.

디렉터리에서 사이트를 제외하는 것은 해당 사이트에 대한 접근 제어를 의미하지 않는다.

## 9. SEO 및 메타데이터

- HTML 문서 언어 설정: `<html lang="en">`
- 페이지 제목: `Site Directory | hhajae`
- 페이지 설명 설정
- Favicon 제공
- Open Graph 메타데이터 제공
- 검색엔진 색인 허용
- Canonical URL 설정 (`https://sites.hhajae.com`)

본 프로젝트는 사용자 탐색을 위한 웹사이트 디렉터리이며, 검색엔진용 XML Sitemap과는 구분한다.

## 10. 유지보수 절차

새로운 웹사이트를 등록하는 절차는 다음과 같다.

1. 웹사이트를 배포하고 도메인을 연결한다.
2. (선택) 커스텀 아이콘을 사용할 경우 로컬 아이콘 디렉터리에 이미지/SVG 파일을 추가한다.
3. `sites.json`의 원하는 계층 위치에 새로운 노드를 추가한다.
4. 변경 사항을 Git 저장소에 반영하면 빌드 검증 후 자동 배포를 통해 디렉터리가 갱신된다.

웹사이트 수정, 삭제 및 트리 구조 변경에도 동일한 `sites.json` 파일을 사용한다.

## 11. 개발 범위 제외

다음 기능은 구현하지 않는다.

- 관리자 페이지
- 웹 기반 콘텐츠 편집
- 사용자 계정 및 인증
- 자체 백엔드 서버
- 데이터베이스
- 실시간 장애 감지
- 서비스 가동률 모니터링
- GitHub API 연동
- 방문자 통계 및 추적
- DNS 레코드 자동 탐색
- URL 파싱 기반 트리 자동 추론

## 12. 완료 기준

- [ ] `sites.hhajae.com`에서 HTTPS로 정상 접근 가능
- [ ] 단일 중첩 `sites.json` 기반 Grid View 카드 목록 자동 생성
- [ ] `sites.json`에 정의된 계층 그대로 Tree View 렌더링 및 접기/펼치기 정상 작동
- [ ] 외부 도메인 및 그룹 전용 노드 정상 표시
- [ ] 새로운 카테고리 자동 반영 및 최초 등장 순 정렬
- [ ] 실시간 검색 및 결과 카운트(`Showing X of Y sites`) 정상 표시
- [ ] 카테고리·운영 상태 단일 선택 필터 및 동시 적용·초기화 정상 작동
- [ ] Grid View에서 카테고리가 달라도 화면 너비에 따라 카드 연속 배치
- [ ] 검색/필터 적용 시 Tree View 상위 경로 자동 펼침(미일치 상위 사이트 노드는 그룹 전용 노드와 동일하게 표시) 및 필터 해제 시 접기 상태 복원
- [ ] 2가지 빈 상태(검색/필터 결과 없음 vs 등록 사이트 없음) 정상 구분
- [ ] Grid / Tree 보기 전환 시 검색 및 필터 유지
- [ ] URL 쿼리 파라미터와 보기·검색·필터 상태 동기화(방문 기록 미누적)
- [ ] 웹사이트, GitHub, Header/Footer 링크 새 탭 안전 이동
- [ ] Lucide 아이콘, 로컬 커스텀 이미지/SVG 경로, 기본 폴백 아이콘 정상 렌더링
- [ ] Light / Dark / System 테마 지원, 설정 유지 및 초기 로드 FOUC 없음
- [ ] 카드 중첩 링크 없는 키보드 접근성 및 `archived` 시각적 구분 적용
- [ ] 모바일·태블릿·데스크톱 반응형 및 깊은 트리 가로 스크롤 없음
- [ ] 잘못된 데이터(URL 중복/형식, 카테고리 앞뒤 공백·예약어 `All`·대소문자 중복, 미존재 아이콘/파일, 빈 그룹 노드)에 대한 빌드 실패 검증
- [ ] Git 기반 자동 빌드 및 배포
- [ ] UI 코드 수정 없이 `sites.json`만으로 웹사이트 추가, 수정, 삭제 및 트리 변경 가능
