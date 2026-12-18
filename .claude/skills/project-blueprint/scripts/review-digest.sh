#!/usr/bin/env bash
#
# Project Blueprint — review digest
#
# Usage:
#   review-digest.sh <project-dir>
#
# Prints every [ASSUMPTION: ...], [NEEDS CLARIFICATION: ...], and unresolved
# placeholder ([Fill...], {{NAME}}, TODO, TBD) found in the project's Markdown
# files, outside code fences and inline code, with file and line references.
# Use it to fill docs/00-index.md §2.4 Decisions to confirm and to verify that
# nothing is silently guessed before user sign-off.
#
# Exit codes:
#   0  digest printed (even when markers are found)
#   2  usage error or missing prerequisite

set -euo pipefail

usage() {
  cat <<'EOF'
Usage: review-digest.sh <project-dir>

Lists [ASSUMPTION], [NEEDS CLARIFICATION], and unresolved placeholder markers
across the project's Markdown files so the user can confirm them before
sign-off (docs/00-index.md §2.4 Decisions to confirm and §2.6 coverage map).
EOF
}

case "${1:-}" in
  -h|--help|"")
    usage
    exit 0
    ;;
esac

TARGET="$1"
shift || true

for arg in "$@"; do
  echo "error: unknown option: $arg" >&2
  usage >&2
  exit 2
done

if [[ ! -d "$TARGET" ]]; then
  echo "error: project directory not found: $TARGET" >&2
  exit 2
fi

if ! command -v perl >/dev/null 2>&1; then
  echo "error: perl is required" >&2
  exit 2
fi

TARGET="$(cd "$TARGET" && pwd)"

perl - "$TARGET" <<'PERL'
use strict;
use warnings;
use File::Find;

my $target = shift @ARGV;
my @files;

find(
    {
        wanted => sub {
            return unless -f $_;
            return unless /\.md$/i;
            push @files, $File::Find::name;
        },
        preprocess => sub {
            return grep { $_ ne '.git' && $_ ne 'node_modules' } @_;
        },
    },
    $target
);

@files = sort @files;
my (@assumptions, @clarifications, @placeholders);

for my $abs (@files) {
    (my $rel = $abs) =~ s/^\Q$target\E\/?//;
    open my $fh, '<', $abs or next;
    my $fence = 0;
    my $line_no = 0;
    while (my $line = <$fh>) {
        $line_no++;
        if ($line =~ /^\s*(?:```|~~~)/) {
            $fence = !$fence;
            next;
        }
        next if $fence;
        $line =~ s/`[^`]*`//g;
        while ($line =~ /(\[ASSUMPTION:[^\]]*\])/g) {
            push @assumptions, "$rel:$line_no: $1";
        }
        while ($line =~ /(\[NEEDS CLARIFICATION:[^\]]*\])/g) {
            push @clarifications, "$rel:$line_no: $1";
        }
        while ($line =~ /(\[Fill(?::[^\]]*)?\]|\{\{[A-Z0-9_]+\}\}|\bTODO\b|\bTBD\b)/g) {
            push @placeholders, "$rel:$line_no: $1";
        }
    }
    close $fh;
}

my $count = scalar @files;
print "Review digest — $target\n";
print "Scanned $count Markdown file(s).\n\n";

sub print_section {
    my ($title, $items) = @_;
    print "$title (" . scalar(@$items) . "):\n";
    if (@$items) {
        print "  $_\n" for @$items;
    }
    else {
        print "  none\n";
    }
    print "\n";
}

print_section('Assumptions to confirm', \@assumptions);
print_section('Open clarifications', \@clarifications);
print_section('Unresolved placeholders', \@placeholders);

print 'Summary: ' . scalar(@assumptions) . ' assumption(s), '
    . scalar(@clarifications) . ' open clarification(s), '
    . scalar(@placeholders) . " unresolved placeholder(s).\n";
PERL
