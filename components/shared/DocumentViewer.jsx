"use client";

import { useState } from "react";
import { Download, Eye, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function isImageUrl(url = "") {
  return /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url);
}

export function DocumentViewer({ label, url }) {
  const [zoom, setZoom] = useState(100);

  if (!url) return null;

  const image = isImageUrl(url);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {image && (
          <div className="overflow-auto rounded-md border bg-muted/20 p-2">
            <img
              src={url}
              alt={label}
              style={{ width: `${zoom}%`, maxWidth: "none" }}
              className="mx-auto rounded-md"
            />
          </div>
        )}

        {image && (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setZoom((value) => Math.max(50, value - 25))}
            >
              <ZoomOut className="mr-1 h-4 w-4" />
              Zoom Out
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setZoom((value) => Math.min(200, value + 25))}
            >
              <ZoomIn className="mr-1 h-4 w-4" />
              Zoom In
            </Button>
            <span className="self-center text-xs text-muted-foreground">
              {zoom}%
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href={url} target="_blank" rel="noreferrer">
              <Eye className="mr-1 h-4 w-4" />
              Open
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href={url} target="_blank" rel="noreferrer">
              <Eye className="mr-1 h-4 w-4" />
              View
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href={url} download target="_blank" rel="noreferrer">
              <Download className="mr-1 h-4 w-4" />
              Download
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
