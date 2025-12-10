@isTest
private class TestEpicExplorerComponent {
    @testSetup
    static void setup() {
        // Create test Epics
        List<Epic__c> epics = new List<Epic__c>();
        for (Integer i = 0; i < 5; i++) {
            String intVal = String.valueOf(i);
            epics.add(new Epic__c(
                Name = 'Test Epic ' + intVal,
                Feature_Description__c = 'Feature Description ' + intVal,
                Sum_of_Related_Work_Item_Sizes__c = i * 10,
                Phase_Desired__c = 'Phase ' + intVal
            ));
        }
        insert epics;

        // Create test Features and relate them to Epics
        List<Feature__c> features = new List<Feature__c>();
        for (Integer i = 0; i < 5; i++) {
            String intVal = String.valueOf(i);
            features.add(new Feature__c(
                Name = 'Test Feature ' + intVal,
                Feature_Description__c = 'Feature Description ' + intVal,
                Sum_of_Related_Work_Item_Sizes__c = i * 5,
                Phase_Desired__c = 'Phase ' + intVal,
                Parent_Epic__c = epics[i].Id
            ));
        }
        insert features;

        // Create test Work Items and relate them to Features
        List<Work_Item__c> workItems = new List<Work_Item__c>();
        for (Integer i = 0; i < 5; i++) {
            String intVal = String.valueOf(i);
            workItems.add(new Work_Item__c(
                Work_Item_Name__c = 'Work Item ' + intVal,
                Description__c = 'Description ' + intVal,
                Work_Item_Size__c = intVal,
                Feature__c = features[i].Id,
                Epic__c = epics[i].Id
            ));
        }
        insert workItems;
    }

    @isTest
    static void testGetData() {
        // Call the method to test
        List<Epic__c> result = EpicExplorerComponent.getData();

        // Verify the results
        System.assertNotEquals(0, result.size(), 'Epics should be returned');
        for (Epic__c epic : result) {
            System.assertNotEquals(null, epic.Id, 'Epic Id should not be null');
            System.assertNotEquals(null, epic.Name, 'Epic Name should not be null');
            System.assertNotEquals(null, epic.Feature_Description__c, 'Epic Feature Description should not be null');
            System.assertNotEquals(null, epic.Sum_of_Related_Work_Item_Sizes__c, 'Epic Sum of Related Work Item Sizes should not be null');
            System.assertNotEquals(null, epic.Phase_Desired__c, 'Epic Phase Desired should not be null');
            
            // Verify related Features
            System.assertNotEquals(0, epic.Features__r.size(), 'Features should be related to Epic');
            for (Feature__c feature : epic.Features__r) {
                System.assertNotEquals(null, feature.Id, 'Feature Id should not be null');
                System.assertNotEquals(null, feature.Name, 'Feature Name should not be null');
                System.assertNotEquals(null, feature.Feature_Description__c, 'Feature Description should not be null');
                System.assertNotEquals(null, feature.Sum_of_Related_Work_Item_Sizes__c, 'Feature Sum of Related Work Item Sizes should not be null');
                System.assertNotEquals(null, feature.Phase_Desired__c, 'Feature Phase Desired should not be null');
            }

            // Verify related Work Items
            System.assertNotEquals(0, epic.Work_Items__r.size(), 'Work Items should be related to Epic');
            for (Work_Item__c workItem : epic.Work_Items__r) {
                System.assertNotEquals(null, workItem.Id, 'Work Item Id should not be null');
                System.assertNotEquals(null, workItem.Work_Item_Name__c, 'Work Item Name should not be null');
                System.assertNotEquals(null, workItem.Description__c, 'Work Item Description should not be null');
                System.assertNotEquals(null, workItem.Work_Item_Size__c, 'Work Item Size should not be null');
            }
        }
    }
}