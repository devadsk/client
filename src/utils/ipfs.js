import axios from 'axios';

export const uploadToIPFS = async (file, onProgress) => {
  // Validate input
  if (!file) {
    throw new Error('No file selected');
  }

  // Check file size (limit to 50MB)
  if (file.size > 50 * 1024 * 1024) {
    throw new Error('File size exceeds 50MB limit');
  }

  // Check file type
  const allowedTypes = ['image/vnd.adobe.photoshop', 'application/octet-stream'];
  if (!allowedTypes.includes(file.type) && !file.name.endsWith('.psd')) {
    throw new Error('Only PSD files are allowed');
  }

  const formData = new FormData();
  formData.append('file', file);

  const metadata = JSON.stringify({
    name: file.name,
  });
  formData.append('pinataMetadata', metadata);

  const options = JSON.stringify({
    cidVersion: 0,
  });
  formData.append('pinataOptions', options);

  try {
    const res = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      formData,
      {
        headers: {
          'Authorization': `Bearer ${process.env.REACT_APP_PINATA_JWT}`,
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress(percentCompleted);
          }
        },
        maxContentLength: 100 * 1024 * 1024, // 100MB max
        timeout: 300000, // 5 minutes timeout
      }
    );

    if (!res.data.IpfsHash) {
      throw new Error('IPFS hash not received from Pinata');
    }

    return res.data.IpfsHash;
  } catch (error) {
    console.error("IPFS upload error:", error);
    
    let errorMessage = 'Failed to upload to IPFS';
    if (error.response) {
      // The request was made and the server responded with a status code
      if (error.response.status === 401) {
        errorMessage = 'Invalid Pinata API credentials';
      } else if (error.response.status === 413) {
        errorMessage = 'File too large for IPFS upload';
      } else if (error.response.data && error.response.data.error) {
        errorMessage = error.response.data.error;
      }
    } else if (error.request) {
      // The request was made but no response was received
      errorMessage = 'Network error - no response from IPFS service';
    }

    throw new Error(errorMessage);
  }
};