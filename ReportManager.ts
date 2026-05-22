import { ReportAdapter } from "./ReportAdapter";
import { JsonReportAdapter } from "./JsonReportAdapter";
import { CsvReportAdapter } from "./CsvReportAdapter";
import { XmlReportAdapter } from "./XmlReportAdapter";
import { AnalyzerFacade } from "./AnalyzerFacade";
import * as fs from "fs";
import * as path from "path";

export class ReportManager {
  private static readonly REPORTS_DIR = "reports";
  private format: string;

  constructor(format: string = "json") {
    this.format = format;
  }

  generateReport(targetPath: string): void {
    try {
      if (!fs.existsSync(targetPath)) {
        throw new Error(`Directory not found: ${targetPath}`);
      }

      const stats = fs.statSync(targetPath);
      if (!stats.isDirectory()) {
        throw new Error(`Path is not a directory: ${targetPath}`);
      }

      const [adapter, fileExtension] = this.getAdapter(this.format);
      const facade = new AnalyzerFacade(adapter);

      this.initReportsDirectory();

      const reportContent = facade.generateReport(targetPath);
      const reportPath = this.buildReportPath(fileExtension);

      fs.writeFileSync(reportPath, reportContent, "utf-8");

      console.log(`Report generated successfully: ${reportPath}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Failed to generate report: ${message}`);
    }
  }

  private initReportsDirectory(): void {
    if (!fs.existsSync(ReportManager.REPORTS_DIR)) {
      fs.mkdirSync(ReportManager.REPORTS_DIR, { recursive: true });
    }
  }

  private getAdapter(format: string): [ReportAdapter, string] {
    switch (format.toLowerCase()) {
      case "json":
        return [new JsonReportAdapter(), "json"];
      case "csv":
        return [new CsvReportAdapter(), "csv"];
      case "xml":
        return [new XmlReportAdapter(), "xml"];
      default:
        throw new Error(
          `Unsupported format: ${format}. Use one of: json, csv, xml.`
        );
    }
  }

  private buildReportPath(fileExtension: string): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `report-${timestamp}.${fileExtension}`;
    return path.join(ReportManager.REPORTS_DIR, fileName);
  }
}
