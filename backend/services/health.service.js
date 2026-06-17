class HealthEngine {
  analyze(metadata, recentCommits) {
    let score = 0;
    const maxScore = 100;
    
    // Commit Frequency Score (Max 30)
    let commitScore = Math.min(recentCommits, 30);
    
    // Contributor Score (Max 20)
    let contributorScore = Math.min(metadata.contributors * 4, 20);
    
    // Activity / Popularity Score (Max 20)
    let activityScore = Math.min((metadata.stars * 2) + metadata.forks, 20);
    
    // Repository Age Score (Max 10)
    const ageInDays = (new Date() - new Date(metadata.createdAt)) / (1000 * 60 * 60 * 24);
    let ageScore = Math.min(ageInDays / 10, 10);
    
    score = commitScore + contributorScore + activityScore + ageScore;
    
    return {
      totalScore: Math.round(score),
      breakdown: {
        commitFrequency: commitScore,
        contributor: contributorScore,
        activity: activityScore,
        age: ageScore
      }
    };
  }
}

module.exports = new HealthEngine();
