import { TemplateFile, TemplateFolder } from "@/modules/playground/lib/path-to-json";

interface WebContainerFile {
  file: {
    contents: string;
  };
}

interface WebContainerDirectory {
  directory: {
    [key: string]: WebContainerFile | WebContainerDirectory;
  };
}

type WebContainerFileSystem = Record<string, WebContainerFile | WebContainerDirectory>;

function isTemplateFile(item: TemplateFile | TemplateFolder): item is TemplateFile {
  return "fileExtension" in item;
}

function isTemplateFolder(item: TemplateFile | TemplateFolder): item is TemplateFolder {
  return "folderName" in item && Array.isArray(item.items);
}

export function transformToWebContainerFormat(template: TemplateFolder): WebContainerFileSystem {
  function processItem(item: TemplateFile | TemplateFolder): WebContainerFile | WebContainerDirectory {
    if (isTemplateFolder(item)) {
      // This is a directory
      const directoryContents: WebContainerFileSystem = {};

      item.items.forEach(subItem => {
        const key = isTemplateFile(subItem) && subItem.fileExtension
          ? `${subItem.filename}.${subItem.fileExtension}`
          : isTemplateFolder(subItem)
          ? subItem.folderName
          : "";
        if (key) {
          directoryContents[key] = processItem(subItem);
        }
      });

      return {
        directory: directoryContents
      };
    } else {
      // This is a file
      return {
        file: {
          contents: item.content
        }
      };
    }
  }

  const result: WebContainerFileSystem = {};

  template.items.forEach(item => {
    const key = isTemplateFile(item) && item.fileExtension
      ? `${item.filename}.${item.fileExtension}`
      : isTemplateFolder(item)
      ? item.folderName
      : "";
    if (key) {
      result[key] = processItem(item);
    }
  });

  return result;
}