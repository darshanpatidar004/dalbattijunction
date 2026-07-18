import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../api/client";
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, useToast, Badge } from "../components/ui";
import { QrCode, Download, Printer, RefreshCw } from "lucide-react";

export default function QRGenerator() {
  const toast = useToast();
  const queryClient = useQueryClient();

  // Query general QR details
  const { data: generalQR, isLoading, isError } = useQuery({
    queryKey: ["general-qr-code"],
    queryFn: async () => {
      const res = await apiClient.get("/qr/menu-general");
      return res.data;
    },
  });

  // Re-generate QR mutation
  const regenerateQRMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.get("/qr/menu-general");
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["general-qr-code"] });
      toast.success("QR code refreshed successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Failed to refresh QR code");
    },
  });

  const handleDownload = () => {
    if (!generalQR) return;
    const link = document.createElement("a");
    link.href = generalQR.qr_image_url;
    link.download = "general_menu_qr.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Flyer QR image download started!");
  };

  const handlePrint = () => {
    if (!generalQR) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Print Menu QR Flyer</title>
          <style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              text-align: center;
              padding: 40px;
              background-color: #ffffff;
            }
            .container {
              border: 4px double #f97316;
              border-radius: 16px;
              padding: 40px 30px;
              display: inline-block;
              max-width: 360px;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            }
            h1 {
              color: #f97316;
              margin: 0 0 5px 0;
              font-size: 28px;
              letter-spacing: 1px;
              font-weight: 900;
            }
            p {
              margin: 5px 0 25px 0;
              font-size: 13px;
              color: #666;
              font-weight: 500;
            }
            img {
              width: 240px;
              height: 240px;
              border: 1px solid #e5e7eb;
              padding: 8px;
              border-radius: 12px;
              background: #fff;
              margin-bottom: 25px;
            }
            .title-badge {
              background-color: #fff7ed;
              color: #ea580c;
              border: 1px solid #ffedd5;
              padding: 4px 12px;
              border-radius: 9999px;
              font-size: 12px;
              font-weight: 700;
              display: inline-block;
              margin-bottom: 12px;
            }
            .scan-text {
              font-size: 15px;
              font-weight: 800;
              color: #ea580c;
              margin-top: 10px;
            }
            .sub-scan-text {
              font-size: 11px;
              color: #9ca3af;
              margin-top: 4px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>DAL BATTI JUNCTION</h1>
            <p>Authentic Rajasthani Cuisine</p>
            <img src="${generalQR.qr_image_url}" alt="QR code" />
            <div>
              <span class="title-badge">DIGITAL MENU ACCESS</span>
            </div>
            <div class="scan-text">🛡️ SCAN TO BROWSE MENU</div>
            <div class="sub-scan-text">View items directly on your smartphone</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-12">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight flex items-center justify-center gap-2">
          <QrCode className="h-8 w-8 text-primary" /> QR Menu Flyer Manager
        </h1>
        <p className="text-muted-foreground text-sm max-w-xl mx-auto">
          Generate and print the master QR flyer. The same QR code is placed on every dining table, allowing guests to scan and view the digital menu instantly.
        </p>
      </div>

      {/* Main Card */}
      <div className="flex justify-center">
        {isLoading ? (
          <Card className="w-full max-w-md border border-border/80 p-8 text-center space-y-4">
            <div className="h-48 w-48 bg-muted rounded-xl mx-auto animate-pulse flex items-center justify-center">
              <QrCode className="h-10 w-10 text-muted-foreground/30 animate-spin" />
            </div>
            <div className="h-4 bg-muted rounded w-2/3 mx-auto animate-pulse" />
            <div className="h-4 bg-muted rounded w-1/2 mx-auto animate-pulse" />
          </Card>
        ) : isError || !generalQR ? (
          <Card className="w-full max-w-md border border-red-200/50 bg-red-50/20 p-8 text-center space-y-4">
            <QrCode className="h-12 w-12 text-red-500/50 mx-auto" />
            <h4 className="font-bold text-base text-red-700">QR Generation Failed</h4>
            <p className="text-xs text-muted-foreground">Make sure the backend server is running and try again.</p>
            <Button size="sm" variant="outline" className="mx-auto" onClick={() => queryClient.invalidateQueries({ queryKey: ["general-qr-code"] })}>
              Retry Loading
            </Button>
          </Card>
        ) : (
          <Card className="w-full max-w-md border-primary/20 bg-primary/5 shadow-xl flex flex-col items-center p-8 text-center space-y-6">
            <div className="space-y-1">
              <Badge variant="primary" className="text-xs uppercase px-3 py-0.5">
                Master QR Active
              </Badge>
              <h3 className="font-extrabold text-2xl text-foreground pt-1">Restaurant Menu Flyer</h3>
              <p className="text-[10px] text-muted-foreground max-w-xs break-all leading-normal">
                Menu Portal Link:<br />
                <a href={generalQR.target_url} target="_blank" rel="noreferrer" className="text-primary hover:underline font-semibold">{generalQR.target_url}</a>
              </p>
            </div>

            {/* Flyer QR Display Box */}
            <div className="h-56 w-56 bg-white border border-border p-4 rounded-2xl flex items-center justify-center shadow-lg transition-transform hover:scale-[1.02]">
              <img
                src={generalQR.qr_image_url}
                alt="Master Menu QR Code"
                className="h-full w-full object-contain"
              />
            </div>

            {/* Info Message */}
            <p className="text-[11px] text-muted-foreground leading-relaxed max-w-xs">
              Place a printed copy of this flyer on each table. Customers can browse all menu items directly on their phones.
            </p>

            {/* Action Buttons */}
            <div className="grid grid-cols-3 gap-2.5 w-full pt-2">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs py-2 shadow-sm font-bold" onClick={handleDownload}>
                <Download className="h-4 w-4" /> Download
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5 text-xs py-2 shadow-sm font-bold" onClick={handlePrint}>
                <Printer className="h-4 w-4" /> Print Flyer
              </Button>
              <Button
                size="sm"
                className="gap-1.5 text-xs py-2 shadow-sm font-bold"
                onClick={() => regenerateQRMutation.mutate()}
                isLoading={regenerateQRMutation.isPending}
              >
                <RefreshCw className="h-4 w-4" /> Refresh
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
