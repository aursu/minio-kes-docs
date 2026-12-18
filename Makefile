help:

	@echo "Run 'make build' to build the docs into public/ (build-pages.sh)."

.PHONY: help build

build:

	@./build-pages.sh public
