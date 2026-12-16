class Argosctl < Formula
  desc "Spend leftover AI coding agent tokens overnight on ideas from your notes"
  homepage "https://github.com/MarselOtska/argos"
  license "MIT"

  on_macos do
    on_arm do
      url "https://github.com/MarselOtska/argos/releases/download/v0.1.0/argosctl-v0.1.0-aarch64-apple-darwin.tar.gz"
      sha256 "0000000000000000000000000000000000000000000000000000000000000000"
    end

    on_intel do
      url "https://github.com/MarselOtska/argos/releases/download/v0.1.0/argosctl-v0.1.0-x86_64-apple-darwin.tar.gz"
      sha256 "0000000000000000000000000000000000000000000000000000000000000000"
    end
  end

  on_linux do
    on_arm do
      url "https://github.com/MarselOtska/argos/releases/download/v0.1.0/argosctl-v0.1.0-aarch64-unknown-linux-gnu.tar.gz"
      sha256 "0000000000000000000000000000000000000000000000000000000000000000"
    end

    on_intel do
      url "https://github.com/MarselOtska/argos/releases/download/v0.1.0/argosctl-v0.1.0-x86_64-unknown-linux-gnu.tar.gz"
      sha256 "0000000000000000000000000000000000000000000000000000000000000000"
    end
  end

  def install
    bin.install "argosctl"
  end

  test do
    assert_match version.to_s, shell_output("#{bin}/argosctl --version")
  end
end
