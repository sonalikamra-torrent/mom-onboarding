@isTest
private class TestlwcSprintPlanningDashboardController {
    @testSetup
    static void setup() {
        // Create test Sprints
        List<Sprint__c> completedSprints = new List<Sprint__c>();
        for (Integer i = 0; i < 7; i++) {
            String intVal = String.valueOf(i);
            completedSprints.add(new Sprint__c(
                Name = 'Test Sprint ' + intVal,
                Start_Date__c = Date.today(),
                End_Date__c = Date.today().addDays(-i),
                Completed_of_Story_Points__c = i * 10,
                Status__c = 'Complete'
            ));
        }

        insert completedSprints;
        

        // Add some Sprints with different statuses
        List<Sprint__c> inProgressSprints = new List<Sprint__c>();
        for (Integer i = 0; i < 3; i++) {
            String intVal = String.valueOf(i);
            inProgressSprints.add(new Sprint__c(
                Name = 'Incomplete Sprint ' + intVal,
                Start_Date__c = Date.today(),
                End_Date__c = Date.today().addDays(-i),
                Completed_of_Story_Points__c = i * 10,
                Status__c = 'In Progress'
            ));
        }
        insert inProgressSprints;
    }

    @isTest
    static void testGetLastFiveCompletedSprints() {
        // Call the method to test
        Test.startTest();
        List<Sprint__c> result = lwcSprintPlanningDashboardController.getLastFiveCompletedSprints();
        Test.stopTest();

        // Verify the results
        System.assertEquals(5, result.size(), 'Should return 5 completed sprints');
        for (Sprint__c sprint : result) {
            System.assertEquals('Complete', sprint.Status__c, 'Sprint status should be Complete');
        }

        // Verify that the returned sprints are ordered by End_Date__c in descending order
        Date previousEndDate = result[0].End_Date__c;
        for (Integer i = 1; i < result.size(); i++) {
            System.assert.isTrue(previousEndDate >= result[i].End_Date__c, 'Sprints should be ordered by End_Date__c in descending order');
            previousEndDate = result[i].End_Date__c;
        }
    }
}