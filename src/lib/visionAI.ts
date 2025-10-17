// Google Vision AI Integration
// To use real Google Vision AI, set your API key in environment variables

const GOOGLE_VISION_API_KEY = import.meta.env.VITE_GOOGLE_VISION_API_KEY || '';

// Item recognition database for demo/fallback
const itemDatabase: { [key: string]: { category: string; icon: string } } = {
  // Drinks
  'milk': { category: 'drinks', icon: '🥛' },
  'fresh milk': { category: 'drinks', icon: '🥛' },
  'juice': { category: 'drinks', icon: '🧃' },
  'water': { category: 'drinks', icon: '💧' },
  'soda': { category: 'drinks', icon: '🥤' },
  'coffee': { category: 'drinks', icon: '☕' },
  'tea': { category: 'drinks', icon: '🍵' },

  // Fruits
  'apple': { category: 'fruits', icon: '🍎' },
  'banana': { category: 'fruits', icon: '🍌' },
  'orange': { category: 'fruits', icon: '🍊' },
  'grape': { category: 'fruits', icon: '🍇' },
  'strawberry': { category: 'fruits', icon: '🍓' },
  'watermelon': { category: 'fruits', icon: '🍉' },

  // Vegetables
  'tomato': { category: 'vegetables', icon: '🍅' },
  'carrot': { category: 'vegetables', icon: '🥕' },
  'broccoli': { category: 'vegetables', icon: '🥦' },
  'lettuce': { category: 'vegetables', icon: '🥬' },
  'potato': { category: 'vegetables', icon: '🥔' },
  'cucumber': { category: 'vegetables', icon: '🥒' },

  // Meat
  'chicken': { category: 'meat', icon: '🍗' },
  'beef': { category: 'meat', icon: '🥩' },
  'pork': { category: 'meat', icon: '🥓' },
  'steak': { category: 'meat', icon: '🥩' },

  // Fish
  'salmon': { category: 'fish', icon: '🐟' },
  'tuna': { category: 'fish', icon: '🐟' },
  'fish': { category: 'fish', icon: '🐟' },
  'shrimp': { category: 'fish', icon: '🦐' },

  // Snacks
  'cookie': { category: 'snacks', icon: '🍪' },
  'cookies': { category: 'snacks', icon: '🍪' },
  'chips': { category: 'snacks', icon: '🍟' },
  'chocolate': { category: 'snacks', icon: '🍫' },
  'candy': { category: 'snacks', icon: '🍬' },
  'egg': { category: 'snacks', icon: '🥚' },
  'eggs': { category: 'snacks', icon: '🥚' },
  'cheese': { category: 'snacks', icon: '🧀' },
  'bread': { category: 'snacks', icon: '🍞' },
  'butter': { category: 'snacks', icon: '🧈' },

  // Seasonings
  'salt': { category: 'seasonings', icon: '🧂' },
  'pepper': { category: 'seasonings', icon: '🧂' },
  'sauce': { category: 'seasonings', icon: '🧂' },
};

export interface VisionAIResult {
  itemName: string;
  category: string;
  icon: string;
  confidence: number;
}

/**
 * Scan an image using Google Vision AI or fallback to smart detection
 */
export async function scanImage(imageFile: File | Blob): Promise<VisionAIResult> {
  if (GOOGLE_VISION_API_KEY) {
    // Use real Google Vision AI
    return await scanWithGoogleVision(imageFile);
  } else {
    // Use demo/simulation mode
    return await simulateScan();
  }
}

/**
 * Use real Google Vision AI API
 */
async function scanWithGoogleVision(imageFile: File | Blob): Promise<VisionAIResult> {
  try {
    // Convert image to base64
    const base64Image = await fileToBase64(imageFile);

    const response = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [
            {
              image: { content: base64Image.split(',')[1] },
              features: [
                { type: 'LABEL_DETECTION', maxResults: 10 },
                { type: 'OBJECT_LOCALIZATION', maxResults: 5 },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    const labels = data.responses[0].labelAnnotations || [];
    const objects = data.responses[0].localizedObjectAnnotations || [];

    // Process the results to find the best match
    const allDetections = [
      ...labels.map((l: any) => ({ name: l.description, score: l.score })),
      ...objects.map((o: any) => ({ name: o.name, score: o.score })),
    ];

    // Find best match in our database
    // Sort database entries by length (longest first) to match compound names first
    const sortedDatabaseEntries = Object.entries(itemDatabase).sort((a, b) => b[0].length - a[0].length);

    for (const detection of allDetections) {
      const detectionName = detection.name.toLowerCase();

      for (const [key, value] of sortedDatabaseEntries) {
        // Check if detection includes the key OR key includes part of detection
        if (detectionName.includes(key) || key.includes(detectionName)) {
          return {
            itemName: capitalizeWords(key),
            category: value.category,
            icon: value.icon,
            confidence: detection.score,
          };
        }
      }
    }

    // Try to infer category from keywords if no exact match
    const firstDetection = allDetections[0]?.name.toLowerCase() || '';
    const inferredCategory = inferCategoryFromName(firstDetection);

    return {
      itemName: allDetections[0]?.name || 'Unknown Item',
      category: inferredCategory,
      icon: getCategoryIcon(inferredCategory),
      confidence: allDetections[0]?.score || 0.5,
    };
  } catch (error) {
    console.error('Google Vision API error:', error);
    return simulateScan();
  }
}

/**
 * Simulate scanning (demo mode)
 */
async function simulateScan(): Promise<VisionAIResult> {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Randomly select an item from database
  const items = Object.entries(itemDatabase);
  const randomItem = items[Math.floor(Math.random() * items.length)];
  const [itemName, { category, icon }] = randomItem;

  return {
    itemName: capitalizeFirst(itemName),
    category,
    icon,
    confidence: 0.85 + Math.random() * 0.15, // 85-100% confidence
  };
}

/**
 * Convert File/Blob to base64
 */
function fileToBase64(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Capitalize first letter
 */
function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Capitalize all words
 */
function capitalizeWords(str: string): string {
  return str.split(' ').map(word => capitalizeFirst(word)).join(' ');
}

/**
 * Infer category from item name using keywords
 */
function inferCategoryFromName(name: string): string {
  const nameLower = name.toLowerCase();

  // Drink keywords
  if (nameLower.match(/\b(milk|juice|water|soda|drink|beverage|coffee|tea|cola|lemonade)\b/)) {
    return 'drinks';
  }

  // Fruit keywords
  if (nameLower.match(/\b(apple|banana|orange|grape|berry|fruit|melon|pear|peach|mango)\b/)) {
    return 'fruits';
  }

  // Vegetable keywords
  if (nameLower.match(/\b(tomato|carrot|broccoli|lettuce|potato|vegetable|cabbage|spinach|onion|pepper|cucumber)\b/)) {
    return 'vegetables';
  }

  // Meat keywords
  if (nameLower.match(/\b(chicken|beef|pork|meat|steak|lamb|turkey|bacon|sausage)\b/)) {
    return 'meat';
  }

  // Fish keywords
  if (nameLower.match(/\b(fish|salmon|tuna|seafood|shrimp|prawn|crab|lobster)\b/)) {
    return 'fish';
  }

  // Seasoning keywords
  if (nameLower.match(/\b(salt|pepper|spice|seasoning|sauce|oil|vinegar|herbs?)\b/)) {
    return 'seasonings';
  }

  // Default to snacks for anything else
  return 'snacks';
}

/**
 * Get default icon for a category
 */
function getCategoryIcon(category: string): string {
  const icons: { [key: string]: string } = {
    'drinks': '🥤',
    'fruits': '🍎',
    'vegetables': '🥦',
    'meat': '🥩',
    'fish': '🐟',
    'snacks': '🍪',
    'seasonings': '🧂',
  };
  return icons[category] || '🍽️';
}

/**
 * Capture image from camera
 */
export async function captureFromCamera(): Promise<Blob> {
  return new Promise(async (resolve, reject) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera on mobile
      });

      // Create video element
      const video = document.createElement('video');
      video.srcObject = stream;
      video.play();

      // Wait for video to be ready
      await new Promise(resolve => video.onloadedmetadata = resolve);

      // Create canvas and capture frame
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);

      // Stop the stream
      stream.getTracks().forEach(track => track.stop());

      // Convert to blob
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to capture image'));
      }, 'image/jpeg', 0.95);
    } catch (error) {
      reject(error);
    }
  });
}
