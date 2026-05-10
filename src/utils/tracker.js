class CentroidTracker {
  constructor(maxDisappeared = 45, maxDistance = 300) {
    this.nextObjectID = 0;
    this.objects = new Map(); // id -> { centroid: [x, y], class: string, disappeared: number }
    this.maxDisappeared = maxDisappeared;
    this.maxDistance = maxDistance;
    this.cumulativeCounts = {
      car: 0,
      person: 0,
      biker: 0,
      truck: 0
    };
  }

  register(centroid, objClass) {
    this.objects.set(this.nextObjectID, {
      centroid,
      class: objClass,
      disappeared: 0
    });
    
    // Increment cumulative count
    if (this.cumulativeCounts[objClass] !== undefined) {
      this.cumulativeCounts[objClass]++;
    }
    
    this.nextObjectID++;
  }

  deregister(objectID) {
    this.objects.delete(objectID);
  }

  update(rects) {
    // rects is an array of { bbox: [x, y, w, h], class: string }
    if (rects.length === 0) {
      // If no detections, increment disappeared frames for all active objects
      for (let [objectID, obj] of this.objects.entries()) {
        obj.disappeared++;
        if (obj.disappeared > this.maxDisappeared) {
          this.deregister(objectID);
        }
      }
      return this.cumulativeCounts;
    }

    // Initialize an array of input centroids
    const inputCentroids = [];
    for (const rect of rects) {
      const [x, y, w, h] = rect.bbox;
      const cX = x + w / 2;
      const cY = y + h / 2;
      inputCentroids.push({ centroid: [cX, cY], class: rect.class, bbox: rect.bbox });
    }

    if (this.objects.size === 0) {
      for (let i = 0; i < inputCentroids.length; i++) {
        this.register(inputCentroids[i].centroid, inputCentroids[i].class);
      }
    } else {
      const objectIDs = Array.from(this.objects.keys());
      const objectCentroids = Array.from(this.objects.values()).map(o => o.centroid);

      // Compute distance matrix
      const D = [];
      for (let i = 0; i < objectCentroids.length; i++) {
        const row = [];
        for (let j = 0; j < inputCentroids.length; j++) {
          const dx = objectCentroids[i][0] - inputCentroids[j].centroid[0];
          const dy = objectCentroids[i][1] - inputCentroids[j].centroid[1];
          row.push(Math.sqrt(dx * dx + dy * dy));
        }
        D.push(row);
      }

      // Simple greedy assignment
      const usedRows = new Set();
      const usedCols = new Set();

      // Find the smallest distance and assign
      // We loop until we've assigned all rows or all columns, or minimum distance is above threshold
      while (usedRows.size < objectCentroids.length && usedCols.size < inputCentroids.length) {
        let minVal = Infinity;
        let minRow = -1;
        let minCol = -1;

        for (let r = 0; r < D.length; r++) {
          if (usedRows.has(r)) continue;
          for (let c = 0; c < D[r].length; c++) {
            if (usedCols.has(c)) continue;
            if (D[r][c] < minVal) {
              minVal = D[r][c];
              minRow = r;
              minCol = c;
            }
          }
        }

        // If the smallest distance is too large, stop matching
        if (minVal > this.maxDistance) {
          break;
        }

        // We found a match
        const objectID = objectIDs[minRow];
        const objClass = inputCentroids[minCol].class;
        
        // Update centroid and reset disappeared if class matches
        const existingObj = this.objects.get(objectID);
        if (existingObj && existingObj.class === objClass) {
          existingObj.centroid = inputCentroids[minCol].centroid;
          existingObj.disappeared = 0;
          
          usedRows.add(minRow);
          usedCols.add(minCol);
        } else {
          // If classes don't match, don't assign here, let it be created/deleted
          D[minRow][minCol] = Infinity; // Invalidate this match
        }
      }

      // Any object not in usedRows has disappeared
      for (let i = 0; i < objectIDs.length; i++) {
        if (!usedRows.has(i)) {
          const objectID = objectIDs[i];
          const obj = this.objects.get(objectID);
          obj.disappeared++;
          if (obj.disappeared > this.maxDisappeared) {
            this.deregister(objectID);
          }
        }
      }

      // Any input not in usedCols is a new object
      for (let j = 0; j < inputCentroids.length; j++) {
        if (!usedCols.has(j)) {
          this.register(inputCentroids[j].centroid, inputCentroids[j].class);
        }
      }
    }

    return this.cumulativeCounts;
  }
}

export default CentroidTracker;
