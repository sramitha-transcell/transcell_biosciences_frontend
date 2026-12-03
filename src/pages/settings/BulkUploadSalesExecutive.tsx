import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Upload, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/redux/store";
import { downloadSalesExecutiveTemplate, uploadSalesExecutiveExcel, fetchUploadHistory, type UploadHistoryItem } from "@/redux/Action/action";
import { uploadFile } from "@/services/api/fileUpload";
import { format } from "date-fns";

export default function BulkUploadSalesExecutive() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [uploadHistory, setUploadHistory] = useState<UploadHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Fetch upload history on component mount
  useEffect(() => {
    const loadUploadHistory = async () => {
      try {
        setLoadingHistory(true);
        const response = await dispatch(fetchUploadHistory({ module_name: "Sales Executive Upload" }));
        if (response.data) {
          setUploadHistory(response.data);
        }
      } catch (error: any) {
        console.error("Failed to fetch upload history:", error);
        // Don't show error toast on initial load, just log it
      } finally {
        setLoadingHistory(false);
      }
    };

    loadUploadHistory();
  }, [dispatch]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setProgress(0);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a file first");
      return;
    }

    setUploading(true);
    setProgress(0);
    
    try {
      // Step 1: Upload file to get a link
      toast.info("Uploading file...");
      setProgress(30);
      
      const fileLink = await uploadFile(file, "sales_executive_upload");
      setProgress(60);
      
      // Step 2: Call the upload_excel API with the file link
      const response = await dispatch(uploadSalesExecutiveExcel(fileLink));
      
      setProgress(100);
      
      if (response.meta.status) {
        toast.success(response.meta.message || "File uploaded successfully! Processing sales executives...");
        
        // Clear the selected file
        setFile(null);
        
        // Refresh upload history after successful upload
        try {
          const historyResponse = await dispatch(fetchUploadHistory({ module_name: "Sales Executive Upload" }));
          if (historyResponse.data) {
            setUploadHistory(historyResponse.data);
          }
        } catch (error) {
          console.error("Failed to refresh upload history:", error);
        }
        
        // Navigate after successful upload
        setTimeout(() => {
          navigate("/settings/sales-executives");
        }, 1500);
      } else {
        throw new Error(response.meta.message || "Upload failed");
      }
    } catch (error: any) {
      console.error("Upload failed:", error);
      toast.error(error?.message || "Failed to upload file");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      setDownloading(true);
      const response = await dispatch(downloadSalesExecutiveTemplate());

      if (response.data?.url) {
        // Create a temporary anchor element to trigger download
        const link = document.createElement("a");
        link.href = response?.data?.url;
        link.download = "sales_executive_template.xlsx";
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Template downloaded successfully");
      } else {
        throw new Error("Download URL not found in response");
      }
    } catch (error: any) {
      console.error("Failed to download template:", error);
      toast.error(error?.message || "Failed to download template");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Link to="/settings" className="hover:text-foreground">Settings</Link> &gt; 
        <Link to="/settings/sales-executives" className="hover:text-foreground"> Sales Executives</Link> &gt; 
        <span className="text-foreground font-medium"> Bulk Upload</span>
      </div>

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/settings/sales-executives">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Bulk Upload Sales Executives</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Upload multiple sales executives at once using CSV or Excel</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Download Template Section */}
        <Card>
          <CardHeader>
            <CardTitle>Download Template</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Click the download template button that will help you download the correct .csv file with correct fields and make your work easy and flow smoother to upload your sales executives.
            </p>
            <Button
              onClick={handleDownloadTemplate}
              disabled={downloading}
              className="w-full sm:w-auto"
            >
              <Download className="h-4 w-4 mr-2" />
              {downloading ? "Downloading..." : "Download Template"}
            </Button>
          </CardContent>
        </Card>

        {/* Upload File Section */}
        <Card>
          <CardHeader>
            <CardTitle>Upload the file</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Uploaded file will be verified and we will not accept the sales executives that are not according to the standards of the .csv file, we can have a look at the upload history section and move forward.
            </p>

            {/* Upload Area */}
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
              <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm font-medium text-foreground mb-2">
                Drag and drop your file here, or click to browse
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                Supported formats: CSV, XLSX (Max size: 10MB)
              </p>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button variant="outline" asChild>
                  <span>Choose File</span>
                </Button>
              </label>
            </div>

            {/* Selected File */}
            {file && (
              <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                <FileText className="h-8 w-8 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
            )}

            {/* Progress */}
            {uploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Uploading...</span>
                  <span className="text-foreground font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            {/* Upload Button */}
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="w-full sm:w-auto"
            >
              <Upload className="h-4 w-4 mr-2" />
              {uploading ? "Uploading..." : "Upload Template"}
            </Button>
          </CardContent>
        </Card>

        {/* Upload History Section */}
        <Card>
          <CardHeader>
            <CardTitle>Upload History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Upload File Name</TableHead>
                    <TableHead>Upload Date</TableHead>
                    <TableHead>Errors</TableHead>
                    <TableHead>Accepted Executives</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingHistory ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : uploadHistory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No upload history found
                      </TableCell>
                    </TableRow>
                  ) : (
                    uploadHistory.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>
                          {row.uploaded_file.split("/").pop() || "Unknown"}
                        </TableCell>
                        <TableCell>
                          {format(new Date(row.createdAt), "yyyy-MM-dd HH:mm:ss")}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {row.failure_count}
                            {row.failure_count !== 0 && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => {
                                  const link = document.createElement("a");
                                  link.href = row.error_log_file;
                                  link.download = `error_log_${row.id}.xlsx`;
                                  link.style.display = "none";
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }}
                                title="Download error log"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{row.succes_count}</TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const link = document.createElement("a");
                              link.href = row.uploaded_file;
                              link.download = row.uploaded_file.split("/").pop() || "uploaded_file.xlsx";
                              link.style.display = "none";
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                          >
                            Download Uploaded File
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
