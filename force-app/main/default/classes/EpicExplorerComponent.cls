public with sharing class EpicExplorerComponent {

	@AuraEnabled (cacheable=true)
	public static List<Epic__c> getData(){
		return [SELECT 	Id, 
						Name,
						Feature_Description__c,
						Sum_of_Related_Work_Item_Sizes__c,
						Phase_Desired__c,
						(SELECT Id, Name, Feature_Description__c,Sum_of_Related_Work_Item_Sizes__c, Phase_Desired__c FROM Features__r),
						(SELECT Id, Work_Item_Name__c,Description__c,Feature__c, Work_Item_Size__c FROM Work_Items__r) 
						FROM Epic__c
				];
	}
}