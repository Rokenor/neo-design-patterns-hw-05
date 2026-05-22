import { ReportAdapter } from "./ReportAdapter";
import { DirectoryReport } from "./DirectoryReport";

export class CsvReportAdapter implements ReportAdapter {
  export(report: DirectoryReport): string {
    const lines: string[] = [];

    lines.push("Metric,Value");
    lines.push(`Total Files,${report.files}`);
    lines.push(`Total Directories,${report.directories}`);
    lines.push(`Total Size (bytes),${report.totalSize}`);
    lines.push("");
    lines.push("Extension,Count");

    const sortedExtensions = Object.entries(report.extensions).sort(
      (a, b) => b[1] - a[1]
    );

    for (const [extension, count] of sortedExtensions) {
      lines.push(`${extension},${count}`);
    }

    return lines.join("\n");
  }
}
