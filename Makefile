PROJECT_ID = daily-report-497505
REGION     = asia-northeast3
SERVICE    = sales-daily-report
IMAGE      = gcr.io/$(PROJECT_ID)/$(SERVICE)
TAG       ?= latest

.PHONY: help setup build push deploy all dev lint test

help:
	@echo "사용 가능한 명령어:"
	@echo "  make setup    - GCP 초기 설정 (최초 1회)"
	@echo "  make build    - Docker 이미지 빌드"
	@echo "  make push     - GCR에 이미지 푸시"
	@echo "  make deploy   - Cloud Run 배포"
	@echo "  make all      - build + push + deploy"
	@echo "  make dev      - 로컬 개발 서버 시작"
	@echo "  make lint     - ESLint 실행"
	@echo "  make test     - 테스트 실행"

## GCP 초기 설정 (최초 1회 실행)
setup:
	gcloud config set project $(PROJECT_ID)
	gcloud config set account hrcho.professor3@gmail.com
	gcloud services enable \
		run.googleapis.com \
		containerregistry.googleapis.com \
		secretmanager.googleapis.com
	gcloud auth configure-docker gcr.io

## Docker 이미지 빌드
build:
	docker build -t $(IMAGE):$(TAG) .

## GCR에 이미지 푸시
push:
	docker push $(IMAGE):$(TAG)

## Cloud Run 배포
deploy:
	gcloud run deploy $(SERVICE) \
		--image $(IMAGE):$(TAG) \
		--platform managed \
		--region $(REGION) \
		--allow-unauthenticated \
		--set-env-vars "NODE_ENV=production" \
		--set-secrets "ANTHROPIC_API_KEY=ANTHROPIC_API_KEY:latest,MONGODB_URL=MONGODB_URL:latest,JWT_SECRET=JWT_SECRET:latest"
	@echo "배포 완료:"
	@gcloud run services describe $(SERVICE) \
		--region $(REGION) \
		--format "value(status.url)"

## 빌드 + 푸시 + 배포 한 번에
all: build push deploy

## 로컬 개발
dev:
	npm run dev

lint:
	npm run lint

test:
	npm test
