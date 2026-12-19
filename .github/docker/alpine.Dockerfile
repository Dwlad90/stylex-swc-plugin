FROM node:22-alpine

# Each musl target is built natively: the image has the CPU of the runner that
# builds it. So the linker is the native `cc`. Do not remove the linker
# variable. For `aarch64-unknown-linux-musl`, `napi build` sets the linker to
# `aarch64-linux-musl-gcc` when this variable is not set, and this image has no
# such program. Turbo gives a task only the variables that its `turbo.json`
# names, so `crates/stylex-rs-compiler/turbo.json` names this one.
ENV PATH="/usr/local/cargo/bin/rustup:/root/.cargo/bin:$PATH" \
  RUSTFLAGS="-C target-feature=-crt-static" \
  CARGO_TARGET_AARCH64_UNKNOWN_LINUX_MUSL_LINKER="cc" \
  CC="clang" \
  CXX="clang++" \
  GN_EXE=gn

RUN apk add --update --no-cache bash wget cmake musl-dev clang llvm build-base python3 && \
  sed -i -e 's/v[[:digit:]]\..*\//edge\//g' /etc/apk/repositories && \
  apk add --update --no-cache --repository https://dl-cdn.alpinelinux.org/alpine/edge/testing \
  rustup \
  git \
  gn \
  tar \
  ninja && \
  apk update && \
  apk upgrade

RUN rustup-init -y && \
  yarn global add pnpm@11.20.0 lerna
