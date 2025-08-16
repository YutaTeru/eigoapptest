// @ts-nocheck - Supabase is loaded from CDN

import type { AudioFile, FileItem } from '../types';

const SUPABASE_URL = 'https://efczjgmtjchthxelhndm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmY3pqZ210amNodGh4ZWxobmRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUwOTg4OTksImV4cCI6MjA3MDY3NDg5OX0.26lUYC5cn2lHqdOzj-WdFuZViFkOYxw3skTADxYCem0';

if (!window.supabase) {
  throw new Error("Supabase client not loaded. Make sure the script tag is in your index.html");
}

const { createClient } = window.supabase;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const AUDIO_BUCKET_NAME = 'English Audio';
const TEXT_BUCKET_NAME = 'English Passages';

const SUPPORTED_AUDIO_FORMATS = ['.mp3', '.wav', '.mp4', '.m4a', '.ogg', '.flac'];
const SUPPORTED_FILE_FORMATS = ['.txt', '.json', '.pdf', '.doc', '.docx'];

export const getAudioFiles = async (): Promise<AudioFile[]> => {
  // Fetch all objects from the bucket root, then filter client-side.
  const { data: fileObjects, error } = await supabase.storage.from(AUDIO_BUCKET_NAME).list('', {
    limit: 100,
    offset: 0,
    sortBy: { column: 'name', order: 'asc' },
  });

  if (error) {
    console.error('Error fetching audio files:', error);
    throw error;
  }

  if (!fileObjects || fileObjects.length === 0) {
    return [];
  }

  const audioFiles = fileObjects
    .filter(file => {
      if (file.id === null) return false;
      const lowerCaseName = file.name.toLowerCase();
      return SUPPORTED_AUDIO_FORMATS.some(format => lowerCaseName.endsWith(format));
    })
    .map(file => {
        const { data: { publicUrl } } = supabase.storage.from(AUDIO_BUCKET_NAME).getPublicUrl(file.name);
        return {
          id: file.id,
          name: file.name,
          publicURL: publicUrl,
        };
      }
    );

  return audioFiles;
};

export const getFiles = async (): Promise<FileItem[]> => {
  const { data: fileObjects, error } = await supabase.storage.from(TEXT_BUCKET_NAME).list('', {
    limit: 100,
    offset: 0,
    sortBy: { column: 'name', order: 'asc' },
  });

  if (error) {
    console.error('Error fetching files:', error);
    throw error;
  }
  
  if (!fileObjects) return [];

  return fileObjects
    .filter(file => {
        if (file.id === null) return false;
        const lowerCaseName = file.name.toLowerCase();
        return SUPPORTED_FILE_FORMATS.some(format => lowerCaseName.endsWith(format));
    })
    .map(file => {
        const { data: { publicUrl } } = supabase.storage.from(TEXT_BUCKET_NAME).getPublicUrl(file.name);
        return {
          id: file.id,
          name: file.name,
          publicURL: publicUrl,
        };
    });
};

export const getTextFileContent = async (fileName: string): Promise<string> => {
    const { data: blob, error } = await supabase.storage.from(TEXT_BUCKET_NAME).download(fileName);
    if (error) {
        console.error('Error downloading text file:', error);
        throw error;
    }
    return blob.text();
}
