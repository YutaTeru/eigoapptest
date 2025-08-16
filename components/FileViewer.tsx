import React, { useState, useEffect, useCallback } from 'react';
import type { FileItem } from '../types';
import { getFiles, getTextFileContent } from '../services/supabase';
import { BackArrowIcon } from './icons/BackArrowIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { RefreshIcon } from './icons/RefreshIcon';
import { PdfIcon } from './icons/PdfIcon';
import { WordIcon } from './icons/WordIcon';

interface FileViewerProps {
    onBackToTitle: () => void;
}

const fileExtensionRegex = /\.(txt|json|pdf|doc|docx)$/i;

const getFileIcon = (fileName: string) => {
    const lowerName = fileName.toLowerCase();
    if (lowerName.endsWith('.pdf')) {
        return <PdfIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />;
    }
    if (lowerName.endsWith('.doc') || lowerName.endsWith('.docx')) {
        return <WordIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />;
    }
    // Default icon for .txt, .json, and others
    if (lowerName.endsWith('.json')) {
        return <DocumentTextIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />;
    }
    return <DocumentTextIcon className="w-6 h-6 text-slate-400 flex-shrink-0" />;
};

const FileViewer: React.FC<FileViewerProps> = ({ onBackToTitle }) => {
    const [files, setFiles] = useState<FileItem[]>([]);
    const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
    const [content, setContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isContentLoaded, setIsContentLoaded] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchFiles = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const fetchedFiles = await getFiles();
            setFiles(fetchedFiles);
        } catch (err) {
            setError('Failed to load files from "English Passages". Please check the folder exists and has public access.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchFiles();
    }, [fetchFiles]);

    const handleFileSelect = async (file: FileItem) => {
        setSelectedFile(file);
        const lowerName = file.name.toLowerCase();
        if (lowerName.endsWith('.txt') || lowerName.endsWith('.json')) {
            setIsContentLoaded(false);
            setError(null);
            try {
                let fileContent = await getTextFileContent(file.name);
                if (lowerName.endsWith('.json')) {
                    try {
                        const parsedJson = JSON.parse(fileContent);
                        fileContent = JSON.stringify(parsedJson, null, 2);
                    } catch (e) {
                        console.error("Failed to parse JSON, displaying raw text.", e);
                    }
                }
                setContent(fileContent);
            } catch (err) {
                setError(`Failed to load content for ${file.name}.`);
                console.error(err);
            } finally {
                setIsContentLoaded(true);
            }
        } else {
            // For PDF, Word, etc., content is handled by URL, so we just set it as loaded.
            setIsContentLoaded(true);
        }
    };
    
    const handleBackToList = () => {
        setSelectedFile(null);
        setContent('');
    };

    const renderFileContent = () => {
        if (!selectedFile) return null;
        const lowerName = selectedFile.name.toLowerCase();

        let contentElement;
        if (lowerName.endsWith('.pdf')) {
            contentElement = (
                <div className="p-8 text-center flex flex-col items-center justify-center h-full">
                    <PdfIcon className="w-24 h-24 text-slate-500 mb-6" />
                    <h3 className="text-xl font-semibold mb-4 text-slate-200">Your PDF is ready to view.</h3>
                    <p className="text-slate-400 mb-6 max-w-md">
                        For the best experience and to use your browser's built-in PDF tools, please open the file in a new tab.
                    </p>
                    <a
                        href={selectedFile.publicURL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-violet-500 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-opacity-75 transition-all duration-200 transform hover:scale-105"
                    >
                        Open PDF in New Tab
                    </a>
                </div>
            );
        } else if (lowerName.endsWith('.doc') || lowerName.endsWith('.docx')) {
            contentElement = (
                <div className="p-8 text-center flex flex-col items-center justify-center h-full">
                    <WordIcon className="w-24 h-24 text-slate-500 mb-6" />
                    <h3 className="text-xl font-semibold mb-4 text-slate-200">Document Preview Not Available</h3>
                    <p className="text-slate-400 mb-6 max-w-md">This file type cannot be previewed directly. Please download it to view.</p>
                    <a
                        href={selectedFile.publicURL}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-violet-500 text-white font-semibold py-2 px-5 rounded-lg shadow-md hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-opacity-75 transition-all duration-200"
                    >
                        Download File
                    </a>
                </div>
            );
        } else {
             contentElement = !isContentLoaded ? (
                <div className="text-center text-slate-400 p-8">Loading content...</div>
            ) : error ? (
                <div className="text-center text-red-400 p-8">{error}</div>
            ) : (
                <pre className="text-slate-300 text-base leading-relaxed whitespace-pre-wrap font-mono p-6 md:p-8">{content}</pre>
            );
        }

        return (
            <div className="flex-grow flex flex-col min-h-0">
                <div className="flex-shrink-0 flex items-center gap-3 p-4 md:p-6 border-b border-slate-700">
                    <button 
                        onClick={handleBackToList} 
                        className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
                        aria-label="Back to file list"
                    >
                        <BackArrowIcon className="w-6 h-6" />
                    </button>
                    <h2 className="text-xl font-bold text-slate-100 truncate">{selectedFile.name.replace(fileExtensionRegex, '')}</h2>
                </div>
                <div className="flex-grow overflow-auto">
                    {contentElement}
                </div>
            </div>
        )
    };

    const renderFileList = () => (
        <div className="flex-grow flex flex-col">
            <div className="flex-shrink-0 flex items-center justify-between gap-4 p-4 md:p-6 border-b border-slate-700">
                <div className="flex items-center gap-3">
                    <button 
                        onClick={onBackToTitle} 
                        className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
                        aria-label="Back to Title Screen"
                    >
                        <BackArrowIcon className="w-6 h-6" />
                    </button>
                    <h2 className="text-2xl font-bold text-slate-100">Files</h2>
                </div>
                <button
                    onClick={fetchFiles}
                    disabled={isLoading}
                    className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Refresh file list"
                >
                    <RefreshIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
            </div>
            <div className="flex-grow overflow-y-auto">
                {isLoading ? (
                    <div className="p-8 text-center text-slate-400">Loading file list...</div>
                ) : error ? (
                    <div className="p-8 text-center text-red-400">{error}</div>
                ) : (
                    <ul className="divide-y divide-slate-700">
                        {files.length > 0 ? files.map((file) => (
                            <li key={file.id}>
                                <button
                                    onClick={() => handleFileSelect(file)}
                                    className="w-full text-left p-4 flex items-center gap-4 transition-colors duration-200 hover:bg-slate-700/50"
                                >
                                    {getFileIcon(file.name)}
                                    <span className="flex-grow text-slate-200">{file.name.replace(fileExtensionRegex, '')}</span>
                                </button>
                            </li>
                        )) : (
                            <li className="p-8 text-center text-slate-500">No supported files found.</li>
                        )}
                    </ul>
                )}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-900 text-slate-300 flex flex-col">
            {selectedFile ? renderFileContent() : renderFileList()}
        </div>
    );
};

export default FileViewer;