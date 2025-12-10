public with sharing class lwcSprintPlanningDashboardController {
    @AuraEnabled(cacheable=true)
    public static List<Sprint__c> getLastFiveCompletedSprints() {
        return [
            SELECT Id, Name, End_Date__c, Completed_of_Story_Points__c, Status__c 
            FROM Sprint__c 
            WHERE Status__c = 'Complete' 
            ORDER BY End_Date__c 
            DESC LIMIT 5
        ];
    }
}